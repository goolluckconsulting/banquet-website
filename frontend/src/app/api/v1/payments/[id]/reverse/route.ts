import { NextResponse, type NextRequest } from 'next/server'
import { recordAuditEvent, requireAuth } from '@/server/auth'
import { withTransaction } from '@/server/db'
import { generateReceiptNumber, roundCurrency } from '@/server/domain'
import { badRequest, conflict, handleApiError, notFound } from '@/server/errors'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requireAuth(req, 'payment_manage')
    const { id: paymentId } = await params
    const body = (await req.json()) as { reason?: string }
    const reason = (body.reason ?? '').trim()
    if (!reason) throw badRequest('Reversal reason is required')

    const result = await withTransaction(async (client) => {
      const origRes = await client.query<{
        id: string
        receipt_number: string
        booking_id: string
        amount: number
        payment_method: string
      }>(
        `SELECT id, receipt_number, booking_id, amount::float8, payment_method::text AS payment_method
         FROM payments WHERE id = $1 FOR UPDATE`,
        [paymentId],
      )
      if (!origRes.rows[0]) throw notFound('Payment not found')
      const orig = origRes.rows[0]
      if (orig.amount <= 0) throw badRequest('Cannot reverse a reversal entry')

      const dup = await client.query(
        'SELECT id FROM payments WHERE reversed_payment_id = $1',
        [paymentId],
      )
      if (dup.rows.length > 0) throw conflict('Payment has already been reversed')

      const today = new Date().toISOString().slice(0, 10)
      const revReceipt = await generateReceiptNumber(client, today)
      const revAmount = roundCurrency(-orig.amount)

      const revRes = await client.query<{ id: string; receipt_number: string }>(
        `INSERT INTO payments
           (receipt_number, booking_id, amount, payment_date, payment_method, transaction_reference,
            received_by, received_by_name, notes, idempotency_key, is_reversal, reversed_payment_id)
         VALUES ($1, $2, $3, $4::date, $5::payment_method, $6, $7, $8, $9, $10, TRUE, $11)
         RETURNING id, receipt_number, booking_id, amount::float8, payment_date::text AS payment_date,
                   payment_method::text AS payment_method, transaction_reference, received_by,
                   received_by_name, notes, idempotency_key, created_at`,
        [
          revReceipt,
          orig.booking_id,
          revAmount,
          today,
          orig.payment_method,
          `REV-OF-${orig.receipt_number}`,
          auth.id,
          auth.full_name,
          `Reversal: ${reason}`,
          `reversal-${paymentId}`,
          paymentId,
        ],
      )

      const bkRes = await client.query<{ total_amount: number }>(
        'SELECT total_amount::float8 FROM bookings WHERE id = $1 FOR UPDATE',
        [orig.booking_id],
      )
      const paidRes = await client.query<{ paid: number }>(
        'SELECT COALESCE(SUM(amount), 0)::float8 AS paid FROM payments WHERE booking_id = $1',
        [orig.booking_id],
      )
      const newPaid = roundCurrency(Math.max(0, paidRes.rows[0].paid))
      const newRem = roundCurrency(Math.max(0, bkRes.rows[0].total_amount - newPaid))

      await client.query(
        'UPDATE bookings SET advance_amount = $1, remaining_amount = $2, updated_by = $3, updated_at = NOW() WHERE id = $4',
        [newPaid, newRem, auth.id, orig.booking_id],
      )

      return { reversal: revRes.rows[0], orig }
    })

    await recordAuditEvent({
      action: 'PAYMENT_REVERSAL',
      actorId: auth.id,
      actorEmail: auth.email,
      actorName: auth.full_name,
      actorRole: auth.role,
      entityType: 'PAYMENT',
      entityId: result.reversal.id,
      summary: `Reversed ${result.orig.receipt_number} (₹${result.orig.amount.toFixed(2)}): ${reason}`,
      metadata: {
        original_payment_id: paymentId,
        original_receipt: result.orig.receipt_number,
        reversal_receipt: result.reversal.receipt_number,
        reason,
      },
    })

    return NextResponse.json(result.reversal, { status: 201 })
  } catch (err) {
    return handleApiError(err)
  }
}
