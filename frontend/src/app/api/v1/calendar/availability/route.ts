import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { withTransaction } from '@/server/db'
import { computeAvailableSlots, expireStaleTentativeBookings } from '@/server/domain'
import { badRequest, handleApiError } from '@/server/errors'

export async function GET(req: NextRequest) {
  try {
    await requireAuth(req, 'calendar_view')
    const sp = req.nextUrl.searchParams
    const hallId = sp.get('hall_id')?.trim()
    const eventDate = sp.get('event_date')?.trim()

    if (!hallId || !eventDate) {
      throw badRequest('hall_id and event_date are required')
    }

    const occupied_slots = await withTransaction(async (client) => {
      await expireStaleTentativeBookings(client)
      const res = await client.query<{
        booking_id: string
        booking_number: string
        start_time: string
        end_time: string
        status: string
        event_type: string
        customer_name: string
        tentative_expires_at: string | null
      }>(
        `SELECT id AS booking_id, booking_number, start_time::text AS start_time,
                end_time::text AS end_time, status::text AS status, event_type,
                customer_name, tentative_expires_at
         FROM bookings
         WHERE hall_id = $1 AND event_date = $2::date
           AND status IN ('TENTATIVE', 'CONFIRMED', 'COMPLETED')
         ORDER BY start_time ASC`,
        [hallId, eventDate],
      )
      return res.rows
    })

    return NextResponse.json({
      hall_id: hallId,
      event_date: eventDate,
      occupied_slots,
      available_slots: computeAvailableSlots(occupied_slots),
    })
  } catch (err) {
    return handleApiError(err)
  }
}
