import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { query, queryOne } from '@/server/db'
import { handleApiError } from '@/server/errors'

export async function GET(req: NextRequest) {
  try {
    await requireAuth(req, 'staff_manage')
    const sp = req.nextUrl.searchParams
    const action = sp.get('action')?.trim() || ''
    const search = sp.get('search')?.trim() || ''
    const page = Math.max(1, Number(sp.get('page') || '1') || 1)
    const pageSize = Math.min(100, Math.max(1, Number(sp.get('page_size') || '20') || 20))
    const offset = (page - 1) * pageSize

    const conditions: string[] = ['1=1']
    const params: unknown[] = []

    if (action) {
      params.push(action)
      conditions.push(`action = $${params.length}`)
    }
    if (search) {
      params.push(`%${search}%`)
      const idx = params.length
      conditions.push(
        `(actor_email ILIKE $${idx} OR actor_name ILIKE $${idx} OR summary ILIKE $${idx})`,
      )
    }

    const where = conditions.join(' AND ')
    const countRow = await queryOne<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM audit_logs WHERE ${where}`,
      params,
    )
    const total = Number(countRow?.count || '0')

    const items = await query(
      `SELECT id, action, actor_id, actor_email, actor_name, actor_role::text AS actor_role,
              entity_type, entity_id, summary, metadata, ip_address, created_at
       FROM audit_logs
       WHERE ${where}
       ORDER BY created_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, pageSize, offset],
    )

    return NextResponse.json({
      items,
      total,
      page,
      page_size: pageSize,
      total_pages: Math.max(1, Math.ceil(total / pageSize)),
    })
  } catch (err) {
    return handleApiError(err)
  }
}
