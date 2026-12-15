import { NextResponse, type NextRequest } from 'next/server'
import type { UserRole } from '@/modules/auth/types'
import {
  REFRESH_COOKIE_NAME,
  generateRefreshToken,
  getPermissionsForRole,
  hashRefreshToken,
  issueAccessToken,
} from '@/server/auth'
import { db, queryOne } from '@/server/db'
import { forbidden, handleApiError, unauthorized } from '@/server/errors'

export async function POST(req: NextRequest) {
  try {
    const rawRefresh = req.cookies.get(REFRESH_COOKIE_NAME)?.value
    if (!rawRefresh) {
      throw unauthorized('Missing refresh token')
    }

    const tokenHash = hashRefreshToken(rawRefresh)
    const session = await queryOne<{
      id: string
      user_id: string
      expires_at: string
      revoked_at: string | null
    }>(
      'SELECT id, user_id, expires_at, revoked_at FROM refresh_tokens WHERE token_hash = $1',
      [tokenHash],
    )

    if (
      !session ||
      session.revoked_at !== null ||
      new Date(session.expires_at).getTime() < Date.now()
    ) {
      throw unauthorized('Refresh token expired or revoked')
    }

    const user = await queryOne<{
      id: string
      email: string
      full_name: string
      role: UserRole
      is_active: boolean
      last_login_at: string | null
      created_at: string
    }>(
      `SELECT id, email, full_name, role::text AS role, is_active, last_login_at, created_at
       FROM users WHERE id = $1`,
      [session.user_id],
    )

    if (!user) throw unauthorized('Account not found')
    if (!user.is_active) throw forbidden('Account is deactivated')

    await db.query(
      'UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = $1',
      [session.id],
    )

    const newRaw = generateRefreshToken()
    const newHash = hashRefreshToken(newRaw)
    const ttlDays = Number(process.env.REFRESH_TOKEN_TTL_DAYS || '7')
    const expiresAt = new Date(Date.now() + ttlDays * 86_400_000)

    await db.query(
      'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
      [user.id, newHash, expiresAt],
    )

    const { token: accessToken, expiresIn } = await issueAccessToken(
      user.id,
      user.email,
      user.role,
    )

    const res = NextResponse.json({
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: expiresIn,
      user: {
        ...user,
        permissions: getPermissionsForRole(user.role),
      },
    })

    res.cookies.set(REFRESH_COOKIE_NAME, newRaw, {
      path: '/api/v1/auth',
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.COOKIE_SECURE === 'true',
      maxAge: ttlDays * 86_400,
    })

    return res
  } catch (err) {
    return handleApiError(err)
  }
}
