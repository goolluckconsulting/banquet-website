import type { UserRole } from '@/modules/auth/types'
import { db, query } from './db'

export async function createNotification(params: {
  notificationType: string
  title: string
  message: string
  entityType?: string | null
  entityId?: string | null
  targetRole?: UserRole | null
  dedupeKey?: string | null
}) {
  try {
    await db.query(
      `INSERT INTO notifications
         (notification_type, title, message, entity_type, entity_id, target_role, dedupe_key)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (dedupe_key) DO NOTHING`,
      [
        params.notificationType,
        params.title,
        params.message,
        params.entityType ?? null,
        params.entityId ?? null,
        params.targetRole ?? null,
        params.dedupeKey ?? null,
      ],
    )
  } catch (err) {
    console.error('[Notification]', err)
  }
}

export async function syncDynamicAlerts() {
  const upcomingEvents = await query<{
    id: string
    booking_number: string
    customer_name: string
    event_date: string
  }>(
    `SELECT id, booking_number, customer_name, event_date::text
     FROM bookings
     WHERE status IN ('CONFIRMED', 'TENTATIVE')
       AND event_date >= CURRENT_DATE
       AND event_date <= CURRENT_DATE + INTERVAL '7 days'`,
  )

  for (const ev of upcomingEvents) {
    await createNotification({
      notificationType: 'UPCOMING_EVENT',
      title: `Upcoming Event: ${ev.booking_number}`,
      message: `${ev.customer_name}'s event is scheduled for ${ev.event_date}.`,
      entityType: 'BOOKING',
      entityId: ev.id,
      dedupeKey: `upcoming-event-${ev.id}-${ev.event_date}`,
    })
  }

  const upcomingDues = await query<{
    id: string
    booking_id: string
    booking_number: string
    label: string
    due_date: string
    rem: number
  }>(
    `SELECT i.id, b.id AS booking_id, b.booking_number, i.label, i.due_date::text,
            (i.scheduled_amount - i.paid_amount)::float8 AS rem
     FROM booking_installments i
     JOIN bookings b ON b.id = i.booking_id
     WHERE b.status <> 'CANCELLED'
       AND (i.scheduled_amount - i.paid_amount) > 0.01
       AND i.due_date >= CURRENT_DATE
       AND i.due_date <= CURRENT_DATE + INTERVAL '7 days'`,
  )

  for (const d of upcomingDues) {
    await createNotification({
      notificationType: 'UPCOMING_PAYMENT_DEADLINE',
      title: `Payment Due Soon: ${d.booking_number}`,
      message: `${d.label} (₹${Math.round(d.rem)}) is due on ${d.due_date}.`,
      entityType: 'BOOKING',
      entityId: d.booking_id,
      dedupeKey: `due-soon-${d.id}-${d.due_date}`,
    })
  }

  const overdue = await query<{
    id: string
    booking_id: string
    booking_number: string
    label: string
    due_date: string
    rem: number
  }>(
    `SELECT i.id, b.id AS booking_id, b.booking_number, i.label, i.due_date::text,
            (i.scheduled_amount - i.paid_amount)::float8 AS rem
     FROM booking_installments i
     JOIN bookings b ON b.id = i.booking_id
     WHERE b.status <> 'CANCELLED'
       AND (i.scheduled_amount - i.paid_amount) > 0.01
       AND i.due_date < CURRENT_DATE`,
  )

  for (const o of overdue) {
    await createNotification({
      notificationType: 'OVERDUE_INSTALLMENT',
      title: `Overdue Installment: ${o.booking_number}`,
      message: `${o.label} (₹${Math.round(o.rem)}) was due on ${o.due_date}.`,
      entityType: 'BOOKING',
      entityId: o.booking_id,
      dedupeKey: `overdue-${o.id}-${o.due_date}`,
    })
  }
}
