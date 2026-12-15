import type { PoolClient } from 'pg'
import { badRequest } from './errors'

export function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100
}

export function validateEventTimings(startTime: string, endTime: string) {
  if (!startTime || !endTime || endTime <= startTime) {
    throw badRequest('Event end time must be strictly after start time')
  }
}

export function validateFinancials(totalAmount: number, advanceAmount: number) {
  if (!Number.isFinite(totalAmount) || !Number.isFinite(advanceAmount)) {
    throw badRequest('Financial amounts must be valid finite numbers')
  }
  if (totalAmount < 0 || advanceAmount < 0) {
    throw badRequest('Total and advance amounts cannot be negative')
  }
  const total = roundCurrency(totalAmount)
  const advance = roundCurrency(advanceAmount)
  if (advance > total) {
    throw badRequest('Advance amount cannot exceed total booking amount')
  }
  return {
    total,
    advance,
    remaining: roundCurrency(total - advance),
  }
}

export function validatePercentageSum(percentages: number[]) {
  if (percentages.length === 0) {
    throw badRequest('At least one installment is required')
  }
  let sum = 0
  for (const p of percentages) {
    if (!Number.isFinite(p) || p <= 0 || p > 100) {
      throw badRequest('Each installment percentage must be between 0 and 100')
    }
    sum += p
  }
  if (Math.abs(sum - 100) > 0.01) {
    throw badRequest(
      `Installment percentages must sum to 100% (currently ${sum.toFixed(2)}%)`,
    )
  }
}

export async function expireStaleTentativeBookings(client: PoolClient) {
  const expired = await client.query<{ id: string; updated_by: string }>(
    `UPDATE bookings
     SET status = 'CANCELLED',
         cancellation_reason = 'Tentative hold expired automatically',
         cancelled_at = NOW(),
         updated_at = NOW()
     WHERE status = 'TENTATIVE'
       AND tentative_expires_at IS NOT NULL
       AND tentative_expires_at < NOW()
     RETURNING id, updated_by`,
  )

  for (const row of expired.rows) {
    const actor = await client.query<{ full_name: string; role: string }>(
      'SELECT full_name, role::text FROM users WHERE id = $1',
      [row.updated_by],
    )
    if (actor.rows[0]) {
      await client.query(
        `INSERT INTO booking_activity_logs
           (booking_id, actor_id, actor_name, actor_role, action, previous_status, new_status, details)
         VALUES ($1, $2, $3, $4::user_role, 'CANCELLED', 'TENTATIVE', 'CANCELLED', '{"reason":"Tentative hold expired automatically"}'::jsonb)`,
        [row.id, row.updated_by, actor.rows[0].full_name, actor.rows[0].role],
      )
    }
  }
}

export function computeAvailableSlots(
  occupied: Array<{ start_time: string; end_time: string }>,
): Array<{ start_time: string; end_time: string }> {
  const dayStart = '08:00:00'
  const dayEnd = '23:30:00'

  const intervals = occupied
    .map((s) => ({
      start: s.start_time.slice(0, 8),
      end: s.end_time.slice(0, 8),
    }))
    .filter((s) => s.end > s.start)
    .sort((a, b) => a.start.localeCompare(b.start))

  const available: Array<{ start_time: string; end_time: string }> = []
  let cursor = dayStart

  for (const slot of intervals) {
    const clampedStart = slot.start > dayStart ? slot.start : dayStart
    const clampedEnd = slot.end < dayEnd ? slot.end : dayEnd
    if (clampedStart > cursor) {
      available.push({ start_time: cursor, end_time: clampedStart })
    }
    if (clampedEnd > cursor) {
      cursor = clampedEnd
    }
  }

  if (cursor < dayEnd) {
    available.push({ start_time: cursor, end_time: dayEnd })
  }
  return available
}

export async function generateReceiptNumber(
  client: PoolClient,
  paymentDate: string,
): Promise<string> {
  const seqRes = await client.query<{ seq: string }>(
    "SELECT nextval('payment_receipt_seq')::text AS seq",
  )
  const year = paymentDate.slice(0, 4)
  return `RCP-${year}-${seqRes.rows[0].seq.padStart(4, '0')}`
}

export async function allocateAmountToInstallmentsTx(
  client: PoolClient,
  bookingId: string,
  paymentId: string,
  amountToAllocate: number,
) {
  let remaining = amountToAllocate
  const instRes = await client.query<{
    id: string
    scheduled_amount: number
    paid_amount: number
  }>(
    `SELECT id, scheduled_amount::float8, paid_amount::float8
     FROM booking_installments
     WHERE booking_id = $1
     ORDER BY due_date ASC, installment_number ASC
     FOR UPDATE`,
    [bookingId],
  )

  for (const inst of instRes.rows) {
    if (remaining <= 0.009) break
    const unpaid = roundCurrency(
      Math.max(0, inst.scheduled_amount - inst.paid_amount),
    )
    if (unpaid <= 0.009) continue
    const alloc = roundCurrency(Math.min(remaining, unpaid))
    if (alloc <= 0) continue

    await client.query(
      `INSERT INTO payment_allocations (payment_id, installment_id, allocated_amount)
       VALUES ($1, $2, $3)`,
      [paymentId, inst.id, alloc],
    )
    await client.query(
      'UPDATE booking_installments SET paid_amount = paid_amount + $1, updated_at = NOW() WHERE id = $2',
      [alloc, inst.id],
    )
    remaining = roundCurrency(remaining - alloc)
  }
}

export async function ensureBookingInstallmentsTx(
  client: PoolClient,
  bookingId: string,
  eventDate: string,
  createdDate: string,
  totalAmount: number,
  initialAdvance: number,
  createdBy: string,
  initialPaymentMethod: 'CASH' | 'PERSONAL_UPI' | 'BANK_TRANSFER' = 'CASH',
  initialTransactionReference?: string | null,
) {
  const countRes = await client.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM booking_installments WHERE booking_id = $1',
    [bookingId],
  )
  if (Number(countRes.rows[0].count) > 0) return

  const tplRes = await client.query<{
    label: string
    percentage: number
    days_before_event: number
    is_at_booking: boolean
  }>(
    'SELECT label, percentage::float8, days_before_event, is_at_booking FROM payment_schedule_templates ORDER BY sort_order ASC',
  )

  let allocatedScheduled = 0
  for (let idx = 0; idx < tplRes.rows.length; idx++) {
    const tpl = tplRes.rows[idx]
    const isLast = idx + 1 === tplRes.rows.length
    const scheduled = isLast
      ? roundCurrency(Math.max(0, totalAmount - allocatedScheduled))
      : roundCurrency(totalAmount * (tpl.percentage / 100))
    if (!isLast) allocatedScheduled = roundCurrency(allocatedScheduled + scheduled)

    let dueDate = createdDate
    if (!tpl.is_at_booking) {
      const d = new Date(`${eventDate}T00:00:00Z`)
      d.setUTCDate(d.getUTCDate() - tpl.days_before_event)
      dueDate = d.toISOString().slice(0, 10)
    }

    await client.query(
      `INSERT INTO booking_installments
         (booking_id, installment_number, label, percentage, scheduled_amount, paid_amount, due_date)
       VALUES ($1, $2, $3, $4, $5, 0, $6::date)`,
      [bookingId, idx + 1, tpl.label, tpl.percentage, scheduled, dueDate],
    )
  }

  const payCountRes = await client.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM payments WHERE booking_id = $1',
    [bookingId],
  )
  if (Number(payCountRes.rows[0].count) === 0 && initialAdvance > 0.009) {
    const userRes = await client.query<{ full_name: string }>(
      'SELECT full_name FROM users WHERE id = $1',
      [createdBy],
    )
    const receiverName = userRes.rows[0]?.full_name ?? 'System'
    const receipt = await generateReceiptNumber(client, createdDate)
    const payRes = await client.query<{ id: string }>(
      `INSERT INTO payments
         (receipt_number, booking_id, amount, payment_date, payment_method, transaction_reference, received_by, received_by_name, notes, idempotency_key)
       VALUES ($1, $2, $3, $4::date, $5::payment_method, $6, $7, $8, 'Initial advance recorded at booking creation', $9)
       RETURNING id`,
      [
        receipt,
        bookingId,
        roundCurrency(initialAdvance),
        createdDate,
        initialPaymentMethod,
        initialTransactionReference?.trim() || 'INITIAL_ADVANCE',
        createdBy,
        receiverName,
        `initial-advance-${bookingId}`,
      ],
    )
    await allocateAmountToInstallmentsTx(
      client,
      bookingId,
      payRes.rows[0].id,
      initialAdvance,
    )
  }
}
