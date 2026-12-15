import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { withTransaction } from '@/server/db'
import { ensureBookingInstallmentsTx, roundCurrency } from '@/server/domain'
import { handleApiError, notFound } from '@/server/errors'

function computeStatus(scheduled: number, paid: number, dueDate: string, today: string) {
  if (paid >= scheduled - 0.01) return 'PAID'
  if (dueDate < today) return 'OVERDUE'
  if (paid > 0.009) return 'PARTIAL'
  return 'PENDING'
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ bookingId: string }> },
) {
  try {
    await requireAuth(req, 'payment_record')
    const { bookingId } = await params

    const data = await withTransaction(async (client) => {
      const bkRes = await client.query<{
        booking_number: string
        customer_name: string
        event_date: string
        total_amount: number
        advance_amount: number
        created_by: string
        created_date: string
      }>(
        `SELECT booking_number, customer_name, event_date::text, total_amount::float8,
                advance_amount::float8, created_by, created_at::date::text AS created_date
         FROM bookings WHERE id = $1 FOR UPDATE`,
        [bookingId],
      )
      if (!bkRes.rows[0]) throw notFound('Booking not found')
      const bk = bkRes.rows[0]

      await ensureBookingInstallmentsTx(
        client,
        bookingId,
        bk.event_date,
        bk.created_date,
        bk.total_amount,
        bk.advance_amount,
        bk.created_by,
      )

      const instRes = await client.query<{
        id: string
        booking_id: string
        installment_number: number
        label: string
        percentage: number
        scheduled_amount: number
        paid_amount: number
        due_date: string
      }>(
        `SELECT id, booking_id, installment_number, label, percentage::float8,
                scheduled_amount::float8, paid_amount::float8, due_date::text
         FROM booking_installments WHERE booking_id = $1 ORDER BY installment_number ASC`,
        [bookingId],
      )

      const payRes = await client.query<{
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
         FROM payments WHERE booking_id = $1 ORDER BY created_at DESC`,
        [bookingId],
      )

      return { bk, instRows: instRes.rows, payments: payRes.rows }
    })

    const today = new Date().toISOString().slice(0, 10)
    const installments = data.instRows.map((row) => ({
      ...row,
      remaining_amount: roundCurrency(Math.max(0, row.scheduled_amount - row.paid_amount)),
      status: computeStatus(row.scheduled_amount, row.paid_amount, row.due_date, today),
    }))

    const total_paid = roundCurrency(
      data.payments.reduce((acc, p) => acc + p.amount, 0),
    )

    return NextResponse.json({
      booking_id: bookingId,
      booking_number: data.bk.booking_number,
      customer_name: data.bk.customer_name,
      total_amount: data.bk.total_amount,
      total_paid,
      remaining_balance: roundCurrency(Math.max(0, data.bk.total_amount - total_paid)),
      overdue_count: installments.filter((i) => i.status === 'OVERDUE').length,
      installments,
      payments: data.payments,
    })
  } catch (err) {
    return handleApiError(err)
  }
}
