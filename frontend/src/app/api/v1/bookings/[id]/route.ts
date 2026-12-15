import { NextResponse, type NextRequest } from 'next/server'
import { recordAuditEvent, requireAuth } from '@/server/auth'
import { queryOne, withTransaction } from '@/server/db'
import {
  expireStaleTentativeBookings,
  validateEventTimings,
  validateFinancials,
} from '@/server/domain'
import { badRequest, conflict, handleApiError, notFound } from '@/server/errors'
import { createNotification } from '@/server/notifications'

const BOOKING_SELECT = `
SELECT
    b.id, b.booking_number, b.customer_id, b.customer_name, b.customer_mobile, b.customer_address,
    b.event_type, b.event_date::text AS event_date, b.start_time::text AS start_time, b.end_time::text AS end_time,
    b.hall_id, h.name AS hall_name, b.guest_count, b.special_instructions,
    b.total_amount::float8, b.advance_amount::float8, b.remaining_amount::float8,
    b.included_services, b.extra_services, b.status::text AS status,
    b.tentative_expires_at, b.cancellation_reason, b.cancelled_at,
    b.created_by, b.updated_by, b.created_at, b.updated_at
FROM bookings b
JOIN halls h ON h.id = b.hall_id
`

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAuth(req, 'booking_view')
    const { id } = await params
    const row = await queryOne(`${BOOKING_SELECT} WHERE b.id = $1`, [id])
    if (!row) throw notFound('Booking not found')
    return NextResponse.json(row)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requireAuth(req, 'booking_update')
    const { id } = await params
    const body = (await req.json()) as {
      customer_name?: string
      customer_mobile?: string
      customer_address?: string
      event_type?: string
      event_date?: string
      start_time?: string
      end_time?: string
      hall_id?: string
      guest_count?: number
      special_instructions?: string
      total_amount?: number
      advance_amount?: number
      included_services?: string[]
      extra_services?: string[]
      status?: string
      tentative_expiry_hours?: number
    }

    const customerName = (body.customer_name ?? '').trim()
    const customerMobile = (body.customer_mobile ?? '').trim()
    const customerAddress = (body.customer_address ?? '').trim()
    const eventType = (body.event_type ?? '').trim()
    const eventDate = (body.event_date ?? '').trim()
    const startTime = (body.start_time ?? '').trim()
    const endTime = (body.end_time ?? '').trim()
    const hallId = (body.hall_id ?? '').trim()
    const guestCount = Number(body.guest_count ?? 0)
    const status = body.status || 'ENQUIRY'

    if (!customerName || !customerMobile || !customerAddress) {
      throw badRequest('Customer name, mobile, and address are required')
    }
    if (!eventType || !eventDate || !hallId) {
      throw badRequest('Event type, date, and hall are required')
    }
    if (!Number.isInteger(guestCount) || guestCount <= 0) {
      throw badRequest('Guest count must be greater than zero')
    }
    if (status === 'CANCELLED') {
      throw badRequest('Use the /cancel endpoint to cancel a booking')
    }

    validateEventTimings(startTime, endTime)
    const { total, advance, remaining } = validateFinancials(
      Number(body.total_amount ?? 0),
      Number(body.advance_amount ?? 0),
    )

    const result = await withTransaction(async (client) => {
      await expireStaleTentativeBookings(client)

      const existing = await client.query<{ status: string; customer_id: string }>(
        'SELECT status::text, customer_id FROM bookings WHERE id = $1',
        [id],
      )
      if (existing.rows.length === 0) throw notFound('Booking not found')
      const prevStatus = existing.rows[0].status
      const customerId = existing.rows[0].customer_id

      if (prevStatus === 'CANCELLED') {
        throw badRequest('Cancelled bookings are archived and cannot be modified')
      }

      if (['TENTATIVE', 'CONFIRMED', 'COMPLETED'].includes(status)) {
        const overlap = await client.query<{ booking_number: string }>(
          `SELECT booking_number FROM bookings
           WHERE hall_id = $1 AND event_date = $2::date
             AND status IN ('TENTATIVE', 'CONFIRMED', 'COMPLETED')
             AND id <> $3
             AND start_time < $5::time AND end_time > $4::time
           LIMIT 1`,
          [hallId, eventDate, id, startTime, endTime],
        )
        if (overlap.rows[0]) {
          throw conflict(
            `Selected hall already has an occupied booking (${overlap.rows[0].booking_number}) in this time slot`,
          )
        }
      }

      await client.query(
        'UPDATE customers SET full_name = $1, mobile = $2, address = $3, updated_at = NOW() WHERE id = $4',
        [customerName, customerMobile, customerAddress, customerId],
      )

      let tentativeExpiresAt: Date | null = null
      if (status === 'TENTATIVE') {
        const hours = Math.min(720, Math.max(1, Number(body.tentative_expiry_hours || 48)))
        tentativeExpiresAt = new Date(Date.now() + hours * 3_600_000)
      }

      await client.query(
        `UPDATE bookings
         SET customer_name = $1, customer_mobile = $2, customer_address = $3,
             event_type = $4, event_date = $5::date, start_time = $6::time, end_time = $7::time,
             hall_id = $8, guest_count = $9, special_instructions = $10,
             total_amount = $11, advance_amount = $12, remaining_amount = $13,
             included_services = $14::jsonb, extra_services = $15::jsonb,
             status = $16::booking_status, tentative_expires_at = $17,
             updated_by = $18, updated_at = NOW()
         WHERE id = $19`,
        [
          customerName,
          customerMobile,
          customerAddress,
          eventType,
          eventDate,
          startTime,
          endTime,
          hallId,
          guestCount,
          body.special_instructions?.trim() || null,
          total,
          advance,
          remaining,
          JSON.stringify(body.included_services ?? []),
          JSON.stringify(body.extra_services ?? []),
          status,
          tentativeExpiresAt,
          auth.id,
          id,
        ],
      )

      const action = prevStatus !== status ? 'STATUS_CHANGED' : 'UPDATED'
      await client.query(
        `INSERT INTO booking_activity_logs
           (booking_id, actor_id, actor_name, actor_role, action, previous_status, new_status, details)
         VALUES ($1, $2, $3, $4::user_role, $5, $6::booking_status, $7::booking_status, $8::jsonb)`,
        [
          id,
          auth.id,
          auth.full_name,
          auth.role,
          action,
          prevStatus,
          status,
          JSON.stringify({ total_amount: total, advance_amount: advance, remaining_amount: remaining }),
        ],
      )

      return { action, prevStatus }
    })

    await recordAuditEvent({
      action: 'BOOKING_UPDATED',
      actorId: auth.id,
      actorEmail: auth.email,
      actorName: auth.full_name,
      actorRole: auth.role,
      entityType: 'BOOKING',
      entityId: id,
      summary: `Updated booking for ${customerName} (${result.action})`,
      metadata: {
        action: result.action,
        previous_status: result.prevStatus,
        new_status: status,
      },
    })

    await createNotification({
      notificationType: 'BOOKING_MODIFIED',
      title: 'Booking Modified',
      message: `${customerName}'s booking on ${eventDate} was updated (${result.action}).`,
      entityType: 'BOOKING',
      entityId: id,
    })

    const updated = await queryOne(`${BOOKING_SELECT} WHERE b.id = $1`, [id])
    return NextResponse.json(updated)
  } catch (err) {
    return handleApiError(err)
  }
}
