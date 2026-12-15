import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { query, withTransaction } from '@/server/db'
import { roundCurrency, validatePercentageSum } from '@/server/domain'
import { badRequest, handleApiError } from '@/server/errors'

export async function GET(req: NextRequest) {
  try {
    await requireAuth(req, 'payment_record')
    const items = await query(
      `SELECT id, label, percentage::float8, days_before_event, is_at_booking, sort_order
       FROM payment_schedule_templates
       ORDER BY sort_order ASC`,
    )
    return NextResponse.json(items)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function PUT(req: NextRequest) {
  try {
    await requireAuth(req, 'services_settings_manage')
    const body = (await req.json()) as {
      items?: Array<{
        label: string
        percentage: number
        days_before_event: number
        is_at_booking: boolean
      }>
    }

    const items = body.items ?? []
    validatePercentageSum(items.map((i) => Number(i.percentage)))

    for (const item of items) {
      if (!item.label?.trim()) throw badRequest('Installment label cannot be empty')
      if ((item.days_before_event ?? 0) < 0) {
        throw badRequest('Days before event cannot be negative')
      }
    }

    await withTransaction(async (client) => {
      await client.query('DELETE FROM payment_schedule_templates')
      for (let idx = 0; idx < items.length; idx++) {
        const it = items[idx]
        await client.query(
          `INSERT INTO payment_schedule_templates (label, percentage, days_before_event, is_at_booking, sort_order)
           VALUES ($1, $2, $3, $4, $5)`,
          [
            it.label.trim(),
            roundCurrency(Number(it.percentage)),
            Number(it.days_before_event) || 0,
            Boolean(it.is_at_booking),
            idx + 1,
          ],
        )
      }
    })

    const updated = await query(
      `SELECT id, label, percentage::float8, days_before_event, is_at_booking, sort_order
       FROM payment_schedule_templates
       ORDER BY sort_order ASC`,
    )
    return NextResponse.json(updated)
  } catch (err) {
    return handleApiError(err)
  }
}
