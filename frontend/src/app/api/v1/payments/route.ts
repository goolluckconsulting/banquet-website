import { NextResponse, type NextRequest } from 'next/server'
import { recordAuditEvent, requireAuth } from '@/server/auth'
import { withTransaction } from '@/server/db'
import {
  allocateAmountToInstallmentsTx,
  ensureBookingInstallmentsTx,
  generateReceiptNumber,
  roundCurrency,
} from '@/server/domain'
import { badRequest, conflict, handleApiError, notFound } from '@/server/errors'

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req, 'payment_record')
    const body = (await req.json()) as {
      booking_id?: string
      amount?: number
      payment_date?: string
      payment_method?: 'CASH' | 'PERSONAL_UPI' | 'BANK_TRANSFER'
      transaction_reference?: string
      notes?: string
      idempotency_key?: string
    }

    const idemKey = (body.idempotency_key ?? '').trim()
    if (!idemKey) {
      throw badRequest('idempotency_key is required to prevent duplicate submissions')
    }
    const rawAmount = Number(body.amount ?? 0)
    if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
      throw badRequest('Payment amount must be greater than zero')
    }
    const amount = roundCurrency(rawAmount)
    const bookingId = (body.booking_id ?? '').trim()
    const paymentDate = (body.payment_date ?? '').trim()
    const paymentMethod = body.payment_method
    if (!bookingId || !paymentDate || !paymentMethod) {
      throw badRequest('booking_id, payment_date, and payment_method are required')
    }

    const result = await withTransaction(async (client) => {
      const existingIdem = await client.query<{
        id: string
        receipt_number: string
        booking_id: string
        amount: number
        payment_date: string
        payment_method: string
        transaction_reference: string | null
        received_by: string
        received_by_name: string
        notes: string | null
        idempotency_key: string
        created_at: string
      }>(
        `SELECT id, receipt_number, booking_id, amount::float8, payment_date::text AS payment_date,
                payment_method::text AS payment_method, transaction_reference, received_by,
                received_by_name, notes, idempotency_key, created_at
         FROM payments WHERE idempotency_key = $1`,
        [idemKey],
      )

      if (existingIdem.rows[0]) {
        const ex = existingIdem.rows[0]
        if (ex.booking_id === bookingId && Math.abs(ex.amount - amount) < 0.01) {
          return { payment: ex, replayed: true }
        }
        throw conflict(
          'Duplicate idempotency_key used with different payment parameters',
        )
      }

      const bkRes = await client.query<{
        status: string
        event_date: string
        total_amount: number
        advance_amount: number
        created_by: string
        created_date: string
      }>(
        `SELECT status::text, event_date::text, total_amount::float8, advance_amount::float8,
                created_by, created_at::date::text AS created_date
         FROM bookings WHERE id = $1 FOR UPDATE`,
        [bookingId],
      )
      if (!bkRes.rows[0]) throw notFound('Booking not found')
      const bk = bkRes.rows[0]
      if (bk.status === 'CANCELLED') {
        throw badRequest('Cannot record payments against a cancelled booking')
      }

      await ensureBookingInstallmentsTx(
        client,
        bookingId,
        bk.event_date,
        bk.created_date,
        bk.total_amount,
        bk.advance_amount,
        bk.created_by,
      )

      const paidRes = await client.query<{ paid: number }>(
        'SELECT COALESCE(SUM(amount), 0)::float8 AS paid FROM payments WHERE booking_id = $1',
        [bookingId],
      )
      const paidSoFar = paidRes.rows[0].paid
      const newTotalPaid = roundCurrency(paidSoFar + amount)
      if (newTotalPaid > bk.total_amount + 0.01) {
        throw badRequest(
          `Payment exceeds remaining balance (Remaining: ${roundCurrency(Math.max(0, bk.total_amount - paidSoFar)).toFixed(2)})`,
        )
      }

      const receiptNumber = await generateReceiptNumber(client, paymentDate)
      const insRes = await client.query<{
        id: string
        receipt_number: string
        booking_id: string
        amount: number
        payment_date: string
        payment_method: string
        transaction_reference: string | null
        received_by: string
        received_by_name: string
        notes: string | null
        idempotency_key: string
        created_at: string
      }>(
        `INSERT INTO payments
           (receipt_number, booking_id, amount, payment_date, payment_method, transaction_reference, received_by, received_by_name, notes, idempotency_key)
         VALUES ($1, $2, $3, $4::date, $5::payment_method, $6, $7, $8, $9, $10)
         RETURNING id, receipt_number, booking_id, amount::float8, payment_date::text AS payment_date,
                   payment_method::text AS payment_method, transaction_reference, received_by,
                   received_by_name, notes, idempotency_key, created_at`,
        [
          receiptNumber,
          bookingId,
          amount,
          paymentDate,
          paymentMethod,
          body.transaction_reference?.trim() || null,
          auth.id,
          auth.full_name,
          body.notes?.trim() || null,
          idemKey,
        ],
      )

      const inserted = insRes.rows[0]
      await allocateAmountToInstallmentsTx(client, bookingId, inserted.id, amount)

      const newRemaining = roundCurrency(Math.max(0, bk.total_amount - newTotalPaid))
      await client.query(
        'UPDATE bookings SET advance_amount = $1, remaining_amount = $2, updated_by = $3, updated_at = NOW() WHERE id = $4',
        [newTotalPaid, newRemaining, auth.id, bookingId],
      )

      await client.query(
        `INSERT INTO booking_activity_logs
           (booking_id, actor_id, actor_name, actor_role, action, details)
         VALUES ($1, $2, $3, $4::user_role, 'PAYMENT_RECORDED', $5::jsonb)`,
        [
          bookingId,
          auth.id,
          auth.full_name,
          auth.role,
          JSON.stringify({
            receipt_number: receiptNumber,
            amount,
            method: paymentMethod,
            remaining_balance: newRemaining,
          }),
        ],
      )

      return { payment: inserted, replayed: false }
    })

    if (!result.replayed) {
      await recordAuditEvent({
        action: 'PAYMENT_COLLECTED',
        actorId: auth.id,
        actorEmail: auth.email,
        actorName: auth.full_name,
        actorRole: auth.role,
        entityType: 'PAYMENT',
        entityId: result.payment.id,
        summary: `Collected ₹${amount.toFixed(2)} (${result.payment.receipt_number})`,
        metadata: {
          booking_id: bookingId,
          receipt_number: result.payment.receipt_number,
          amount,
          method: paymentMethod,
        },
      })
    }

    return NextResponse.json(result.payment, {
      status: result.replayed ? 200 : 201,
    })
  } catch (err) {
    return handleApiError(err)
  }
}
