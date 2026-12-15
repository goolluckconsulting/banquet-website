import { NextResponse, type NextRequest } from 'next/server'
import { recordAuditEvent, requireAuth } from '@/server/auth'
import { queryOne } from '@/server/db'
import { roundCurrency } from '@/server/domain'
import { badRequest, handleApiError, notFound } from '@/server/errors'

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requireAuth(req, 'services_settings_manage')
    const { id } = await params
    const body = (await req.json()) as {
      name?: string
      category?: string
      description?: string
      default_price?: number
      is_included_default?: boolean
      is_active?: boolean
    }
    const name = (body.name ?? '').trim()
    const price = Number(body.default_price ?? 0)
    if (!name) throw badRequest('Service name is required')
    if (!Number.isFinite(price) || price < 0) {
      throw badRequest('Default price must be zero or positive')
    }

    const updated = await queryOne<{
      id: string
      name: string
      default_price: number
      is_active: boolean
    }>(
      `UPDATE services_catalog
       SET name = $1, category = $2::service_category, description = $3,
           default_price = $4, is_included_default = $5, is_active = $6, updated_at = NOW()
       WHERE id = $7
       RETURNING id, name, category::text AS category, description, default_price::float8,
                 is_included_default, is_active, created_at, updated_at`,
      [
        name,
        body.category || 'OTHER',
        body.description?.trim() || null,
        roundCurrency(price),
        Boolean(body.is_included_default),
        body.is_active ?? true,
        id,
      ],
    )
    if (!updated) throw notFound('Service not found')

    await recordAuditEvent({
      action: 'SERVICE_PRICING_CHANGED',
      actorId: auth.id,
      actorEmail: auth.email,
      actorName: auth.full_name,
      actorRole: auth.role,
      entityType: 'SERVICE',
      entityId: updated.id,
      summary: `Updated service '${updated.name}' default price to ₹${updated.default_price.toFixed(2)}`,
      metadata: {
        service_name: updated.name,
        default_price: updated.default_price,
        is_active: updated.is_active,
      },
    })

    return NextResponse.json(updated)
  } catch (err) {
    return handleApiError(err)
  }
}
