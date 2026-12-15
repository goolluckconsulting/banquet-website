import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { withTransaction } from '@/server/db'
import { expireStaleTentativeBookings, validateEventTimings } from '@/server/domain'
import { badRequest, handleApiError } from '@/server/errors'

export async function POST(req: NextRequest) {
  try {
    await requireAuth(req, 'calendar_view')
    const body = (await req.json()) as {
      hall_id?: string
      event_date?: string
      start_time?: string
      end_time?: string
      exclude_booking_id?: string
    }

    if (!body.hall_id || !body.event_date || !body.start_time || !body.end_time) {
      throw badRequest('hall_id, event_date, start_time, and end_time are required')
    }
    validateEventTimings(body.start_time, body.end_time)

    const conflicts = await withTransaction(async (client) => {
      await expireStaleTentativeBookings(client)
      const res = await client.query(
        `SELECT id AS booking_id, booking_number, start_time::text AS start_time,
                end_time::text AS end_time, status::text AS status, event_type,
                customer_name, tentative_expires_at
         FROM bookings
         WHERE hall_id = $1 AND event_date = $2::date
           AND status IN ('TENTATIVE', 'CONFIRMED', 'COMPLETED')
           AND ($3::uuid IS NULL OR id <> $3)
           AND start_time < $5::time AND end_time > $4::time
         ORDER BY start_time ASC`,
        [
          body.hall_id,
          body.event_date,
          body.exclude_booking_id ?? null,
          body.start_time,
          body.end_time,
        ],
      )
      return res.rows
    })

    return NextResponse.json({
      available: conflicts.length === 0,
      conflicting_bookings: conflicts,
    })
  } catch (err) {
    return handleApiError(err)
  }
}
