import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { query, queryOne } from '@/server/db'
import { roundCurrency } from '@/server/domain'
import { handleApiError } from '@/server/errors'

export async function GET(req: NextRequest) {
  try {
    await requireAuth(req, 'revenue_reports_view')
    const sp = req.nextUrl.searchParams
    const dateFrom = sp.get('date_from')?.trim() || null
    const dateTo = sp.get('date_to')?.trim() || null
    const hallId = sp.get('hall_id')?.trim() || null

    const bConds = ['1=1']
    const bParams: unknown[] = []
    if (dateFrom) {
      bParams.push(dateFrom)
      bConds.push(`event_date >= $${bParams.length}::date`)
    }
    if (dateTo) {
      bParams.push(dateTo)
      bConds.push(`event_date <= $${bParams.length}::date`)
    }
    if (hallId) {
      bParams.push(hallId)
      bConds.push(`hall_id = $${bParams.length}`)
    }

    const kpiRow = await queryOne<{
      total_booking_value: number
      pending_payments: number
      total_bookings: string
      upcoming_events: string
      cancelled_bookings: string
    }>(
      `SELECT
         COALESCE(SUM(CASE WHEN status <> 'CANCELLED' THEN total_amount ELSE 0 END), 0)::float8 AS total_booking_value,
         COALESCE(SUM(CASE WHEN status <> 'CANCELLED' THEN remaining_amount ELSE 0 END), 0)::float8 AS pending_payments,
         COUNT(*)::text AS total_bookings,
         COUNT(*) FILTER (WHERE status <> 'CANCELLED' AND event_date >= CURRENT_DATE)::text AS upcoming_events,
         COUNT(*) FILTER (WHERE status = 'CANCELLED')::text AS cancelled_bookings
       FROM bookings
       WHERE ${bConds.join(' AND ')}`,
      bParams,
    )

    const pConds = ['1=1']
    const pParams: unknown[] = []
    if (dateFrom) {
      pParams.push(dateFrom)
      pConds.push(`p.payment_date >= $${pParams.length}::date`)
    }
    if (dateTo) {
      pParams.push(dateTo)
      pConds.push(`p.payment_date <= $${pParams.length}::date`)
    }
    if (hallId) {
      pParams.push(hallId)
      pConds.push(`b.hall_id = $${pParams.length}`)
    }
    const pWhere = pConds.join(' AND ')

    const colRow = await queryOne<{ total_collections: number }>(
      `SELECT COALESCE(SUM(p.amount), 0)::float8 AS total_collections
       FROM payments p
       JOIN bookings b ON b.id = p.booking_id
       WHERE ${pWhere}`,
      pParams,
    )

    const [
      daily_collections,
      monthly_revenue,
      yearly_revenue,
      payment_method_distribution,
      booking_trends,
      occupancy_stats,
      expense_summary,
    ] = await Promise.all([
      query(
        `SELECT p.payment_date::text AS label, COALESCE(SUM(p.amount), 0)::float8 AS amount
         FROM payments p JOIN bookings b ON b.id = p.booking_id
         WHERE ${pWhere}
         GROUP BY p.payment_date ORDER BY p.payment_date ASC LIMIT 31`,
        pParams,
      ),
      query(
        `SELECT TO_CHAR(payment_date, 'YYYY-MM') AS label, COALESCE(SUM(amount), 0)::float8 AS amount
         FROM payments GROUP BY TO_CHAR(payment_date, 'YYYY-MM') ORDER BY label ASC LIMIT 12`,
      ),
      query(
        `SELECT EXTRACT(YEAR FROM payment_date)::int::text AS label, COALESCE(SUM(amount), 0)::float8 AS amount
         FROM payments GROUP BY EXTRACT(YEAR FROM payment_date) ORDER BY label ASC`,
      ),
      query(
        `SELECT payment_method::text AS label, COALESCE(SUM(amount), 0)::float8 AS amount
         FROM payments GROUP BY payment_method ORDER BY amount DESC`,
      ),
      query<{ label: string; count: string }>(
        `SELECT TO_CHAR(event_date, 'YYYY-MM') AS label, COUNT(*)::text AS count
         FROM bookings WHERE status <> 'CANCELLED'
         GROUP BY TO_CHAR(event_date, 'YYYY-MM') ORDER BY label ASC LIMIT 12`,
      ),
      query<{ hall_name: string; bookings_count: string; occupied_hours: number }>(
        `SELECT h.name AS hall_name, COUNT(b.id)::text AS bookings_count,
                COALESCE(SUM(EXTRACT(EPOCH FROM (b.end_time - b.start_time)) / 3600.0), 0)::float8 AS occupied_hours
         FROM halls h
         LEFT JOIN bookings b ON b.hall_id = h.id AND b.status IN ('TENTATIVE', 'CONFIRMED', 'COMPLETED')
         GROUP BY h.id, h.name ORDER BY occupied_hours DESC`,
      ),
      query(
        `SELECT category::text AS label, COALESCE(SUM(amount), 0)::float8 AS amount
         FROM expenses GROUP BY category ORDER BY amount DESC`,
      ),
    ])

    return NextResponse.json({
      kpis: {
        total_booking_value: roundCurrency(kpiRow?.total_booking_value ?? 0),
        total_collections: roundCurrency(colRow?.total_collections ?? 0),
        pending_payments: roundCurrency(kpiRow?.pending_payments ?? 0),
        total_bookings: Number(kpiRow?.total_bookings ?? 0),
        upcoming_events: Number(kpiRow?.upcoming_events ?? 0),
        cancelled_bookings: Number(kpiRow?.cancelled_bookings ?? 0),
      },
      daily_collections,
      monthly_revenue,
      yearly_revenue,
      payment_method_distribution,
      booking_trends: booking_trends.map((r) => ({
        label: r.label,
        count: Number(r.count),
      })),
      occupancy_stats: occupancy_stats.map((r) => ({
        hall_name: r.hall_name,
        bookings_count: Number(r.bookings_count),
        occupied_hours: r.occupied_hours,
      })),
      expense_summary,
    })
  } catch (err) {
    return handleApiError(err)
  }
}
