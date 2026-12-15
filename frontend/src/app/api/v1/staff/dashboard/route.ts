import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { query, queryOne } from '@/server/db'
import { handleApiError } from '@/server/errors'

export async function GET(req: NextRequest) {
  try {
    await requireAuth(req, 'calendar_view')
    const sp = req.nextUrl.searchParams
    const hallId = sp.get('hall_id')?.trim() || null
    const page = Math.max(1, Number(sp.get('page') || '1') || 1)
    const pageSize = Math.min(50, Math.max(1, Number(sp.get('page_size') || '10') || 10))
    const offset = (page - 1) * pageSize

    const hallCond = hallId ? ' AND b.hall_id = $1' : ''
    const hallParams = hallId ? [hallId] : []

    const todays_events = await query(
      `SELECT b.id, b.booking_number, b.customer_name, b.customer_mobile,
              b.event_type, b.event_date::text, b.start_time::text, b.end_time::text,
              h.name AS hall_name, b.guest_count, b.status::text AS status
       FROM bookings b
       JOIN halls h ON h.id = b.hall_id
       WHERE b.event_date = CURRENT_DATE AND b.status <> 'CANCELLED'${hallCond}
       ORDER BY b.start_time ASC`,
      hallParams,
    )

    const countRow = await queryOne<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM bookings b
       WHERE b.event_date >= CURRENT_DATE AND b.status <> 'CANCELLED'${hallCond}`,
      hallParams,
    )
    const upcoming_total = Number(countRow?.count ?? 0)

    const upcoming_events = await query(
      `SELECT b.id, b.booking_number, b.customer_name, b.customer_mobile,
              b.event_type, b.event_date::text, b.start_time::text, b.end_time::text,
              h.name AS hall_name, b.guest_count, b.status::text AS status
       FROM bookings b
       JOIN halls h ON h.id = b.hall_id
       WHERE b.event_date >= CURRENT_DATE AND b.status <> 'CANCELLED'${hallCond}
       ORDER BY b.event_date ASC, b.start_time ASC
       LIMIT $${hallParams.length + 1} OFFSET $${hallParams.length + 2}`,
      [...hallParams, pageSize, offset],
    )

    const custRow = await queryOne<{ count: string }>(
      'SELECT COUNT(*)::text AS count FROM customers',
    )

    return NextResponse.json({
      summary: {
        todays_count: todays_events.length,
        upcoming_total,
        total_customers: Number(custRow?.count ?? 0),
      },
      todays_events,
      upcoming_events,
      page,
      page_size: pageSize,
      total_pages: Math.max(1, Math.ceil(upcoming_total / pageSize)),
    })
  } catch (err) {
    return handleApiError(err)
  }
}
