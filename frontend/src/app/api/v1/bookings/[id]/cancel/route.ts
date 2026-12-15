import { NextResponse, type NextRequest } from 'next/server'
import { recordAuditEvent, requireAuth } from '@/server/auth'
import { queryOne, withTransaction } from '@/server/db'
import { badRequest, handleApiError, notFound } from '@/server/errors'
import { createNotification } from '@/server/notifications'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requireAuth(req, 'booking_update')
    const { id } = await params
    const body = (await req.json()) as { reason?: string }
    const reason = (body.reason ?? '').trim() || 'Cancelled by staff/admin'

    const prevStatus = await withTransaction(async (client) => {
      const existing = await client.query<{ status: string }>(
        'SELECT status::text FROM bookings WHERE id = $1 FOR UPDATE',
        [id],
      )
      if (existing.rows.length === 0) throw notFound('Booking not found')
      const prev = existing.rows[0].status
      if (prev === 'CANCELLED') throw badRequest('Booking is already cancelled')
      if (prev === 'COMPLETED') {
        throw badRequest('Completed bookings cannot be cancelled')
      }

      await client.query(
        `UPDATE bookings
         SET status = 'CANCELLED', cancellation_reason = $1, cancelled_at = NOW(), updated_by = $2, updated_at = NOW()
         WHERE id = $3`,
        [reason, auth.id, id],
      )

      await client.query(
        `INSERT INTO booking_activity_logs
           (booking_id, actor_id, actor_name, actor_role, action, previous_status, new_status, details)
         VALUES ($1, $2, $3, $4::user_role, 'CANCELLED', $5::booking_status, 'CANCELLED', $6::jsonb)`,
        [id, auth.id, auth.full_name, auth.role, prev, JSON.stringify({ reason })],
      )
      return prev
    })

    await recordAuditEvent({
      action: 'BOOKING_CANCELLED',
      actorId: auth.id,
      actorEmail: auth.email,
      actorName: auth.full_name,
      actorRole: auth.role,
      entityType: 'BOOKING',
      entityId: id,
      summary: `Cancelled booking (${reason})`,
      metadata: { previous_status: prevStatus, reason },
    })

    await createNotification({
      notificationType: 'BOOKING_CANCELLED',
      title: 'Booking Cancelled',
      message: `Booking was cancelled: ${reason}`,
      entityType: 'BOOKING',
      entityId: id,
    })

    const updated = await queryOne(
      `SELECT b.id, b.booking_number, b.customer_id, b.customer_name, b.customer_mobile, b.customer_address,
              b.event_type, b.event_date::text AS event_date, b.start_time::text AS start_time, b.end_time::text AS end_time,
              b.hall_id, h.name AS hall_name, b.guest_count, b.special_instructions,
              b.total_amount::float8, b.advance_amount::float8, b.remaining_amount::float8,
              b.included_services, b.extra_services, b.status::text AS status,
              b.tentative_expires_at, b.cancellation_reason, b.cancelled_at,
              b.created_by, b.updated_by, b.created_at, b.updated_at
       FROM bookings b JOIN halls h ON h.id = b.hall_id WHERE b.id = $1`,
      [id],
    )
    return NextResponse.json(updated)
  } catch (err) {
    return handleApiError(err)
  }
}
