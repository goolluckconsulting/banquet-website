import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { queryOne } from '@/server/db'
import { badRequest, handleApiError, notFound } from '@/server/errors'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAuth(req, 'services_settings_manage')
    const { id } = await params
    const body = (await req.json()) as { is_active?: boolean }
    if (typeof body.is_active !== 'boolean') {
      throw badRequest('is_active boolean is required')
    }

    const updated = await queryOne(
      `UPDATE services_catalog SET is_active = $1, updated_at = NOW() WHERE id = $2
       RETURNING id, name, category::text AS category, description, default_price::float8,
                 is_included_default, is_active, created_at, updated_at`,
      [body.is_active, id],
    )
    if (!updated) throw notFound('Service not found')
    return NextResponse.json(updated)
  } catch (err) {
    return handleApiError(err)
  }
}
