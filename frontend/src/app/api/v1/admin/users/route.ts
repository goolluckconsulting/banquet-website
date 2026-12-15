import { NextResponse, type NextRequest } from 'next/server'
import type { UserRole } from '@/modules/auth/types'
import {
  getPermissionsForRole,
  hashPassword,
  recordAuditEvent,
  requireAuth,
} from '@/server/auth'
import { query, queryOne } from '@/server/db'
import { badRequest, conflict, handleApiError } from '@/server/errors'

export async function GET(req: NextRequest) {
  try {
    await requireAuth(req, 'staff_manage')
    const users = await query<{
      id: string
      email: string
      full_name: string
      role: UserRole
      is_active: boolean
      last_login_at: string | null
      created_at: string
    }>(
      `SELECT id, email, full_name, role::text AS role, is_active, last_login_at, created_at
       FROM users
       ORDER BY created_at DESC`,
    )
    return NextResponse.json(
      users.map((u) => ({ ...u, permissions: getPermissionsForRole(u.role) })),
    )
  } catch (err) {
    return handleApiError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req, 'staff_manage')
    const body = (await req.json()) as {
      email?: string
      full_name?: string
      password?: string
      role?: UserRole
    }

    const email = (body.email ?? '').trim().toLowerCase()
    const fullName = (body.full_name ?? '').trim()
    const password = body.password ?? ''
    const role: UserRole = body.role === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : 'STAFF'

    if (!email || !email.includes('@')) throw badRequest('Valid email is required')
    if (!fullName) throw badRequest('Full name is required')
    if (password.length < 8) {
      throw badRequest('Password must be at least 8 characters')
    }

    const existing = await queryOne<{ id: string }>(
      'SELECT id FROM users WHERE LOWER(email) = $1',
      [email],
    )
    if (existing) {
      throw conflict('An account with this email already exists')
    }

    const created = await queryOne<{
      id: string
      email: string
      full_name: string
      role: UserRole
      is_active: boolean
      last_login_at: string | null
      created_at: string
    }>(
      `INSERT INTO users (email, full_name, password_hash, role)
       VALUES ($1, $2, $3, $4::user_role)
       RETURNING id, email, full_name, role::text AS role, is_active, last_login_at, created_at`,
      [email, fullName, hashPassword(password), role],
    )

    if (created) {
      await recordAuditEvent({
        action: 'USER_PERMISSION_CHANGED',
        actorId: auth.id,
        actorEmail: auth.email,
        actorName: auth.full_name,
        actorRole: auth.role,
        entityType: 'USER',
        entityId: created.id,
        summary: `Created ${role} account for ${created.email}`,
        metadata: { target_email: created.email, role, is_active: true },
      })
    }

    return NextResponse.json(
      created ? { ...created, permissions: getPermissionsForRole(created.role) } : null,
      { status: 201 },
    )
  } catch (err) {
    return handleApiError(err)
  }
}
