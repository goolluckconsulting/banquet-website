import { NextResponse, type NextRequest } from 'next/server'
import { getPermissionsForRole, requireAuth } from '@/server/auth'
import { queryOne } from '@/server/db'
import { handleApiError } from '@/server/errors'

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth(req)
    const user = await queryOne<{
      id: string
      email: string
      full_name: string
      role: 'SUPER_ADMIN' | 'STAFF'
      is_active: boolean
      last_login_at: string | null
      created_at: string
    }>(
      `SELECT id, email, full_name, role::text AS role, is_active, last_login_at, created_at
       FROM users WHERE id = $1`,
      [auth.id],
    )
    return NextResponse.json({
      ...user,
      permissions: getPermissionsForRole(auth.role),
    })
  } catch (err) {
    return handleApiError(err)
  }
}
