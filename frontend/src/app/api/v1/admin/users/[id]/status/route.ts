import { NextResponse, type NextRequest } from 'next/server'
import type { UserRole } from '@/modules/auth/types'
import { getPermissionsForRole, recordAuditEvent, requireAuth } from '@/server/auth'
import { db, queryOne } from '@/server/db'
import { badRequest, handleApiError, notFound } from '@/server/errors'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requireAuth(req, 'staff_manage')
    const { id: targetId } = await params
    const body = (await req.json()) as { is_active?: boolean }

    if (typeof body.is_active !== 'boolean') {
      throw badRequest('is_active boolean is required')
    }
    if (targetId === auth.id && !body.is_active) {
      throw badRequest('You cannot deactivate your own account')
    }

    const updated = await queryOne<{
      id: string
      email: string
      full_name: string
      role: UserRole
      is_active: boolean
      last_login_at: string | null
      created_at: string
    }>(
      `UPDATE users
       SET is_active = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, email, full_name, role::text AS role, is_active, last_login_at, created_at`,
      [body.is_active, targetId],
    )

    if (!updated) throw notFound('User not found')

    if (!body.is_active) {
      await db.query(
        'UPDATE refresh_tokens SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL',
        [targetId],
      )
    }

    await recordAuditEvent({
      action: 'USER_PERMISSION_CHANGED',
      actorId: auth.id,
      actorEmail: auth.email,
      actorName: auth.full_name,
      actorRole: auth.role,
      entityType: 'USER',
      entityId: targetId,
      summary: `Set account ${updated.email} active=${body.is_active}`,
      metadata: { target_email: updated.email, is_active: body.is_active },
    })

    return NextResponse.json({
      ...updated,
      permissions: getPermissionsForRole(updated.role),
    })
  } catch (err) {
    return handleApiError(err)
  }
}
