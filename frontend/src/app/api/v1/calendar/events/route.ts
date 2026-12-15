import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { query, withTransaction } from '@/server/db'
import { expireStaleTentativeBookings } from '@/server/domain'
import { badRequest, handleApiError } from '@/server/errors'

export async function GET(req: NextRequest) {
  try {
    await requireAuth(req, 'calendar_view')
    const sp = req.nextUrl.searchParams
    const dateFrom = sp.get('date_from')?.trim()
    const dateTo = sp.get('date_to')?.trim()
    const hallId = sp.get('hall_id')?.trim() || null
    const includeCancelled = sp.get('include_cancelled') !== 'false'

    if (!dateFrom || !dateTo || dateTo < dateFrom) {
      throw badRequest('Valid date_from and date_to are required')
    }

    await withTransaction(async (client) => {
      await expireStaleTentativeBookings(client)
    })

    const conds = ['b.event_date >= $1::date', 'b.event_date <= $2::date']
    const params: unknown[] = [dateFrom, dateTo]

    if (hallId) {
      params.push(hallId)
      conds.push(`b.hall_id = $${params.length}`)
    }
    if (!includeCancelled) {
      conds.push("b.status <> 'CANCELLED'")
    }

    const events = await query(
      `SELECT b.id, b.booking_number, b.customer_name, b.customer_mobile,
              b.event_type, b.event_date::text AS event_date,
              b.start_time::text AS start_time, b.end_time::text AS end_time,
              b.hall_id, h.name AS hall_name, b.guest_count,
              b.status::text AS status, b.tentative_expires_at
       FROM bookings b
       JOIN halls h ON h.id = b.hall_id
       WHERE ${conds.join(' AND ')}
       ORDER BY b.event_date ASC, b.start_time ASC`,
      params,
    )

    return NextResponse.json(events)
  } catch (err) {
    return handleApiError(err)
  }
}
