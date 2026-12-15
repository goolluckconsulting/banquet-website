import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { queryOne } from '@/server/db'
import { roundCurrency } from '@/server/domain'
import { handleApiError, notFound } from '@/server/errors'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAuth(req, 'payment_record')
    const { id } = await params

    const payment = await queryOne<{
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
       FROM payments WHERE id = $1`,
      [id],
    )
    if (!payment) throw notFound('Payment receipt not found')

    const bk = await queryOne<{
      booking_number: string
      customer_name: string
      customer_mobile: string
      event_type: string
      event_date: string
      hall_name: string
      total_amount: number
    }>(
      `SELECT b.booking_number, b.customer_name, b.customer_mobile, b.event_type,
              b.event_date::text AS event_date, h.name AS hall_name, b.total_amount::float8
       FROM bookings b JOIN halls h ON h.id = b.hall_id WHERE b.id = $1`,
      [payment.booking_id],
    )
    if (!bk) throw notFound('Booking not found')

    const paidRow = await queryOne<{ total_paid: number }>(
      'SELECT COALESCE(SUM(amount), 0)::float8 AS total_paid FROM payments WHERE booking_id = $1',
      [payment.booking_id],
    )
    const totalPaid = roundCurrency(paidRow?.total_paid ?? 0)

    return NextResponse.json({
      receipt_number: payment.receipt_number,
      payment,
      booking_number: bk.booking_number,
      customer_name: bk.customer_name,
      customer_mobile: bk.customer_mobile,
      event_type: bk.event_type,
      event_date: bk.event_date,
      hall_name: bk.hall_name,
      total_booking_amount: bk.total_amount,
      total_paid_amount: totalPaid,
      remaining_balance: roundCurrency(Math.max(0, bk.total_amount - totalPaid)),
    })
  } catch (err) {
    return handleApiError(err)
  }
}
