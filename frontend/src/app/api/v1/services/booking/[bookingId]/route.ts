import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { query, queryOne } from '@/server/db'
import { roundCurrency } from '@/server/domain'
import { badRequest, handleApiError, notFound } from '@/server/errors'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ bookingId: string }> },
) {
  try {
    await requireAuth(req, 'booking_view')
    const { bookingId } = await params
    const items = await query(
      `SELECT id, booking_id, service_id, service_name, category::text AS category,
              billing_type, agreed_price::float8, quantity, notes, created_at
       FROM booking_service_items
       WHERE booking_id = $1
       ORDER BY created_at ASC`,
      [bookingId],
    )
    return NextResponse.json(items)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ bookingId: string }> },
) {
  try {
    await requireAuth(req, 'booking_update')
    const { bookingId } = await params
    const body = (await req.json()) as {
      service_id?: string
      billing_type?: string
      agreed_price?: number
      quantity?: number
      notes?: string
    }

    const billingType = (body.billing_type ?? 'EXTRA').trim().toUpperCase()
    if (billingType !== 'INCLUDED' && billingType !== 'EXTRA') {
      throw badRequest('billing_type must be INCLUDED or EXTRA')
    }
    const quantity = Number(body.quantity ?? 1)
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw badRequest('Quantity must be greater than zero')
    }

    const bk = await queryOne('SELECT id FROM bookings WHERE id = $1', [bookingId])
    if (!bk) throw notFound('Booking not found')

    const svc = await queryOne<{
      id: string
      name: string
      category: string
      default_price: number
      is_active: boolean
    }>(
      'SELECT id, name, category::text AS category, default_price::float8, is_active FROM services_catalog WHERE id = $1',
      [body.service_id],
    )
    if (!svc) throw notFound('Service not found in catalog')
    if (!svc.is_active) {
      throw badRequest('Inactive services cannot be added to a booking')
    }

    const agreedPrice =
      billingType === 'INCLUDED'
        ? Number(body.agreed_price ?? 0)
        : Number(body.agreed_price ?? svc.default_price)

    if (!Number.isFinite(agreedPrice) || agreedPrice < 0) {
      throw badRequest('Agreed price must be zero or positive')
    }

    const snapshot = await queryOne(
      `INSERT INTO booking_service_items
         (booking_id, service_id, service_name, category, billing_type, agreed_price, quantity, notes)
       VALUES ($1, $2, $3, $4::service_category, $5, $6, $7, $8)
       RETURNING id, booking_id, service_id, service_name, category::text AS category,
                 billing_type, agreed_price::float8, quantity, notes, created_at`,
      [
        bookingId,
        svc.id,
        svc.name,
        svc.category,
        billingType,
        roundCurrency(agreedPrice),
        quantity,
        body.notes?.trim() || null,
      ],
    )

    return NextResponse.json(snapshot, { status: 201 })
  } catch (err) {
    return handleApiError(err)
  }
}
