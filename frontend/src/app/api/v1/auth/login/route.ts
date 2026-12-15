import { NextResponse, type NextRequest } from 'next/server'
import type { UserRole } from '@/modules/auth/types'
import {
  REFRESH_COOKIE_NAME,
  checkLoginRateLimit,
  clearLoginRateLimit,
  ensureDevSeedUsers,
  generateRefreshToken,
  getPermissionsForRole,
  hashRefreshToken,
  issueAccessToken,
  recordAuditEvent,
  verifyPassword,
} from '@/server/auth'
import { db, queryOne } from '@/server/db'
import { badRequest, forbidden, handleApiError, unauthorized } from '@/server/errors'

export async function POST(req: NextRequest) {
  try {
    await ensureDevSeedUsers()
    const body = (await req.json()) as { email?: string; password?: string }
    const email = (body.email ?? '').trim().toLowerCase()
    const password = body.password ?? ''

    if (!email || !password) {
      throw badRequest('Email and password are required')
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
    const ua = req.headers.get('user-agent')?.slice(0, 256) || null
    const rateKey = `${ip}:${email}`
    checkLoginRateLimit(rateKey)

    const user = await queryOne<{
      id: string
      email: string
      full_name: string
      password_hash: string
      role: UserRole
      is_active: boolean
      last_login_at: string | null
      created_at: string
    }>(
      `SELECT id, email, full_name, password_hash, role::text AS role, is_active, last_login_at, created_at
       FROM users
       WHERE LOWER(email) = $1`,
      [email],
    )

    if (!user) {
      await db.query(
        `INSERT INTO login_audit_logs (user_id, email, success, failure_reason, ip_address, user_agent)
         VALUES (NULL, $1, FALSE, 'USER_NOT_FOUND', $2, $3)`,
        [email, ip, ua],
      )
      throw unauthorized('Invalid email or password')
    }

    if (!user.is_active) {
      await db.query(
        `INSERT INTO login_audit_logs (user_id, email, success, failure_reason, ip_address, user_agent)
         VALUES ($1, $2, FALSE, 'ACCOUNT_DEACTIVATED', $3, $4)`,
        [user.id, email, ip, ua],
      )
      throw forbidden('This account has been deactivated. Contact an administrator.')
    }

    if (!verifyPassword(password, user.password_hash)) {
      await db.query(
        `INSERT INTO login_audit_logs (user_id, email, success, failure_reason, ip_address, user_agent)
         VALUES ($1, $2, FALSE, 'INVALID_PASSWORD', $3, $4)`,
        [user.id, email, ip, ua],
      )
      await recordAuditEvent({
        action: 'LOGIN_FAILED',
        actorId: user.id,
        actorEmail: email,
        actorName: user.full_name,
        actorRole: user.role,
        entityType: 'USER',
        entityId: user.id,
        summary: 'Failed login attempt (invalid password)',
        metadata: { reason: 'INVALID_PASSWORD' },
        ipAddress: ip,
      })
      throw unauthorized('Invalid email or password')
    }

    clearLoginRateLimit(rateKey)
    const { token: accessToken, expiresIn } = await issueAccessToken(
      user.id,
      user.email,
      user.role,
    )

    const rawRefresh = generateRefreshToken()
    const refreshHash = hashRefreshToken(rawRefresh)
    const ttlDays = Number(process.env.REFRESH_TOKEN_TTL_DAYS || '7')
    const expiresAt = new Date(Date.now() + ttlDays * 86_400_000)

    await db.query(
      'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
      [user.id, refreshHash, expiresAt],
    )
    await db.query(
      'UPDATE users SET last_login_at = NOW(), updated_at = NOW() WHERE id = $1',
      [user.id],
    )
    await db.query(
      `INSERT INTO login_audit_logs (user_id, email, success, failure_reason, ip_address, user_agent)
       VALUES ($1, $2, TRUE, NULL, $3, $4)`,
      [user.id, email, ip, ua],
    )
    await recordAuditEvent({
      action: 'LOGIN_SUCCESS',
      actorId: user.id,
      actorEmail: user.email,
      actorName: user.full_name,
      actorRole: user.role,
      entityType: 'USER',
      entityId: user.id,
      summary: 'User signed in',
      metadata: { role: user.role },
      ipAddress: ip,
    })

    const res = NextResponse.json({
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: expiresIn,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        permissions: getPermissionsForRole(user.role),
        is_active: user.is_active,
        last_login_at: user.last_login_at,
        created_at: user.created_at,
      },
    })

    res.cookies.set(REFRESH_COOKIE_NAME, rawRefresh, {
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
