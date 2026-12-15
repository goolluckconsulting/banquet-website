import { NextResponse, type NextRequest } from 'next/server'
import { recordAuditEvent, requireAuth } from '@/server/auth'
import { query, queryOne, withTransaction } from '@/server/db'
import {
  ensureBookingInstallmentsTx,
  expireStaleTentativeBookings,
  validateEventTimings,
  validateFinancials,
} from '@/server/domain'
import { badRequest, conflict, handleApiError } from '@/server/errors'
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

export async function GET(req: NextRequest) {
  try {
    await requireAuth(req, 'booking_view')
    const sp = req.nextUrl.searchParams
    const search = sp.get('search')?.trim() || ''
    const status = sp.get('status')?.trim() || ''
    const hallId = sp.get('hall_id')?.trim() || ''
    const dateFrom = sp.get('date_from')?.trim() || ''
    const dateTo = sp.get('date_to')?.trim() || ''

    const conds = ['1=1']
    const params: unknown[] = []

    if (search) {
      params.push(`%${search}%`)
      const idx = params.length
      conds.push(
        `(b.booking_number ILIKE $${idx} OR b.customer_name ILIKE $${idx} OR b.customer_mobile ILIKE $${idx} OR b.event_type ILIKE $${idx})`,
      )
    }
    if (status) {
      params.push(status)
      conds.push(`b.status = $${params.length}::booking_status`)
    }
    if (hallId) {
      params.push(hallId)
      conds.push(`b.hall_id = $${params.length}`)
    }
    if (dateFrom) {
      params.push(dateFrom)
      conds.push(`b.event_date >= $${params.length}::date`)
    }
    if (dateTo) {
      params.push(dateTo)
      conds.push(`b.event_date <= $${params.length}::date`)
    }

    const rows = await query(
      `${BOOKING_SELECT} WHERE ${conds.join(' AND ')} ORDER BY b.event_date ASC, b.start_time ASC, b.created_at DESC`,
      params,
    )
    return NextResponse.json(rows)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req, 'booking_create')
    const body = (await req.json()) as {
      customer_id?: string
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
      advance_payment_method?: 'CASH' | 'PERSONAL_UPI' | 'BANK_TRANSFER'
      advance_transaction_reference?: string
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
      throw badRequest('Cannot create a booking directly in CANCELLED status')
    }

    validateEventTimings(startTime, endTime)
    const { total, advance, remaining } = validateFinancials(
      Number(body.total_amount ?? 0),
      Number(body.advance_amount ?? 0),
    )

    const createdId = await withTransaction(async (client) => {
      await expireStaleTentativeBookings(client)

      const hallCheck = await client.query(
        'SELECT id FROM halls WHERE id = $1 AND is_active = TRUE',
        [hallId],
      )
      if (hallCheck.rows.length === 0) {
        throw badRequest('Selected banquet hall does not exist or is inactive')
      }

      if (['TENTATIVE', 'CONFIRMED', 'COMPLETED'].includes(status)) {
        const overlap = await client.query<{ booking_number: string }>(
          `SELECT booking_number FROM bookings
           WHERE hall_id = $1 AND event_date = $2::date
             AND status IN ('TENTATIVE', 'CONFIRMED', 'COMPLETED')
             AND start_time < $4::time AND end_time > $3::time
           LIMIT 1`,
          [hallId, eventDate, startTime, endTime],
        )
        if (overlap.rows[0]) {
          throw conflict(
            `Selected hall already has an occupied booking (${overlap.rows[0].booking_number}) in this time slot`,
          )
        }
      }

      let customerId = body.customer_id?.trim() || null
      if (customerId) {
        const upd = await client.query(
          'UPDATE customers SET full_name = $1, mobile = $2, address = $3, updated_at = NOW() WHERE id = $4 RETURNING id',
          [customerName, customerMobile, customerAddress, customerId],
        )
        if (upd.rows.length === 0) {
          throw badRequest('Referenced customer_id not found')
        }
      } else {
        const ins = await client.query<{ id: string }>(
          'INSERT INTO customers (full_name, mobile, address) VALUES ($1, $2, $3) RETURNING id',
          [customerName, customerMobile, customerAddress],
        )
        customerId = ins.rows[0].id
      }

      const seqRes = await client.query<{ seq: string }>(
        "SELECT nextval('booking_number_seq')::text AS seq",
      )
      const bookingNumber = `BK-${eventDate.slice(0, 4)}-${seqRes.rows[0].seq.padStart(4, '0')}`

      let tentativeExpiresAt: Date | null = null
      if (status === 'TENTATIVE') {
        const hours = Math.min(720, Math.max(1, Number(body.tentative_expiry_hours || 48)))
        tentativeExpiresAt = new Date(Date.now() + hours * 3_600_000)
      }

      const bkRes = await client.query<{ id: string }>(
        `INSERT INTO bookings (
           booking_number, customer_id, customer_name, customer_mobile, customer_address,
           event_type, event_date, start_time, end_time, hall_id, guest_count,
           special_instructions, total_amount, advance_amount, remaining_amount,
           included_services, extra_services, status, tentative_expires_at, created_by, updated_by
         )
         VALUES (
           $1, $2, $3, $4, $5,
           $6, $7::date, $8::time, $9::time, $10, $11,
           $12, $13, $14, $15,
           $16::jsonb, $17::jsonb, $18::booking_status, $19, $20, $20
         )
         RETURNING id`,
        [
          bookingNumber,
          customerId,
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
        ],
      )

      const bookingId = bkRes.rows[0].id
      const createdDate = new Date().toISOString().slice(0, 10)
      const advanceMethod =
        body.advance_payment_method === 'PERSONAL_UPI' ||
        body.advance_payment_method === 'BANK_TRANSFER'
          ? body.advance_payment_method
          : 'CASH'

      await ensureBookingInstallmentsTx(
        client,
        bookingId,
        eventDate,
        createdDate,
        total,
        advance,
        auth.id,
        advanceMethod,
        body.advance_transaction_reference ?? null,
      )

      await client.query(
        `INSERT INTO booking_activity_logs
           (booking_id, actor_id, actor_name, actor_role, action, previous_status, new_status, details)
         VALUES ($1, $2, $3, $4::user_role, 'CREATED', NULL, $5::booking_status, $6::jsonb)`,
        [
          bookingId,
          auth.id,
          auth.full_name,
          auth.role,
          status,
          JSON.stringify({
            booking_number: bookingNumber,
            total_amount: total,
            advance_amount: advance,
          }),
        ],
      )

      return { bookingId, bookingNumber }
    })

    await recordAuditEvent({
      action: 'BOOKING_CREATED',
      actorId: auth.id,
      actorEmail: auth.email,
      actorName: auth.full_name,
      actorRole: auth.role,
      entityType: 'BOOKING',
      entityId: createdId.bookingId,
      summary: `Created booking ${createdId.bookingNumber} for ${customerName}`,
      metadata: {
        booking_number: createdId.bookingNumber,
        status,
        total_amount: total,
      },
    })

    await createNotification({
      notificationType: 'NEW_BOOKING',
      title: `New Booking: ${createdId.bookingNumber}`,
      message: `${customerName} · ${eventType} on ${eventDate}`,
      entityType: 'BOOKING',
      entityId: createdId.bookingId,
    })

    const created = await queryOne(`${BOOKING_SELECT} WHERE b.id = $1`, [
      createdId.bookingId,
    ])
    return NextResponse.json(created, { status: 201 })
  } catch (err) {
    return handleApiError(err)
  }
}
