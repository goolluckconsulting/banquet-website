import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { withTransaction } from '@/server/db'
import {
  allocateAmountToInstallmentsTx,
  roundCurrency,
  validatePercentageSum,
} from '@/server/domain'
import { handleApiError, notFound } from '@/server/errors'

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ bookingId: string }> },
) {
  try {
    await requireAuth(req, 'payment_manage')
    const { bookingId } = await params
    const body = (await req.json()) as {
      items?: Array<{ label: string; percentage: number; due_date: string }>
    }
    const items = body.items ?? []
    validatePercentageSum(items.map((i) => Number(i.percentage)))

    await withTransaction(async (client) => {
      const bkRes = await client.query<{ total_amount: number }>(
        'SELECT total_amount::float8 FROM bookings WHERE id = $1 FOR UPDATE',
        [bookingId],
      )
      if (!bkRes.rows[0]) throw notFound('Booking not found')
      const totalAmount = bkRes.rows[0].total_amount

      await client.query(
        'DELETE FROM payment_allocations WHERE installment_id IN (SELECT id FROM booking_installments WHERE booking_id = $1)',
        [bookingId],
      )
      await client.query('DELETE FROM booking_installments WHERE booking_id = $1', [
        bookingId,
      ])

      let allocated = 0
      for (let idx = 0; idx < items.length; idx++) {
        const it = items[idx]
        const isLast = idx + 1 === items.length
        const scheduled = isLast
          ? roundCurrency(Math.max(0, totalAmount - allocated))
          : roundCurrency(totalAmount * (Number(it.percentage) / 100))
        if (!isLast) allocated = roundCurrency(allocated + scheduled)

        await client.query(
          `INSERT INTO booking_installments
             (booking_id, installment_number, label, percentage, scheduled_amount, paid_amount, due_date)
           VALUES ($1, $2, $3, $4, $5, 0, $6::date)`,
          [bookingId, idx + 1, it.label.trim(), roundCurrency(Number(it.percentage)), scheduled, it.due_date],
        )
      }

      const existingPays = await client.query<{ id: string; amount: number }>(
        'SELECT id, amount::float8 FROM payments WHERE booking_id = $1 ORDER BY created_at ASC',
        [bookingId],
      )
      for (const p of existingPays.rows) {
        if (p.amount > 0) {
          await allocateAmountToInstallmentsTx(client, bookingId, p.id, p.amount)
        }
      }
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    return handleApiError(err)
  }
}
