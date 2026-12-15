import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { query, queryOne } from '@/server/db'
import { handleApiError, notFound } from '@/server/errors'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAuth(req, 'booking_history_view')
    const { id } = await params
    const exists = await queryOne('SELECT id FROM bookings WHERE id = $1', [id])
    if (!exists) throw notFound('Booking not found')

    const logs = await query(
      `SELECT id, booking_id, actor_id, actor_name, actor_role::text AS actor_role,
              action, previous_status::text AS previous_status, new_status::text AS new_status,
              details, created_at
       FROM booking_activity_logs
       WHERE booking_id = $1
       ORDER BY created_at DESC`,
      [id],
    )
    return NextResponse.json(logs)
  } catch (err) {
    return handleApiError(err)
  }
}
