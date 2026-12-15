import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { query, queryOne } from '@/server/db'
import { roundCurrency } from '@/server/domain'
import { badRequest, conflict, handleApiError } from '@/server/errors'

export async function GET(req: NextRequest) {
  try {
    await requireAuth(req, 'booking_view')
    const activeOnly = req.nextUrl.searchParams.get('active_only') === 'true'
    const items = await query(
      `SELECT id, name, category::text AS category, description, default_price::float8,
              is_included_default, is_active, created_at, updated_at
       FROM services_catalog
       ${activeOnly ? 'WHERE is_active = TRUE' : ''}
       ORDER BY category ASC, name ASC`,
    )
    return NextResponse.json(items)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAuth(req, 'services_settings_manage')
    const body = (await req.json()) as {
      name?: string
      category?: string
      description?: string
      default_price?: number
      is_included_default?: boolean
    }
    const name = (body.name ?? '').trim()
    const price = Number(body.default_price ?? 0)
    if (!name) throw badRequest('Service name is required')
    if (!Number.isFinite(price) || price < 0) {
      throw badRequest('Default price must be zero or positive')
    }

    const existing = await queryOne('SELECT id FROM services_catalog WHERE LOWER(name) = LOWER($1)', [
      name,
    ])
    if (existing) throw conflict('A service with this name already exists')

    const created = await queryOne(
      `INSERT INTO services_catalog (name, category, description, default_price, is_included_default)
       VALUES ($1, $2::service_category, $3, $4, $5)
       RETURNING id, name, category::text AS category, description, default_price::float8,
                 is_included_default, is_active, created_at, updated_at`,
      [
        name,
        body.category || 'OTHER',
        body.description?.trim() || null,
        roundCurrency(price),
        Boolean(body.is_included_default),
      ],
    )
    return NextResponse.json(created, { status: 201 })
  } catch (err) {
    return handleApiError(err)
  }
}
