import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { SignJWT, jwtVerify } from 'jose'
import type { NextRequest } from 'next/server'
import type { Permission, UserRole } from '@/modules/auth/types'
import { db, queryOne } from './db'
import { forbidden, tooManyRequests, unauthorized } from './errors'

export const REFRESH_COOKIE_NAME = 'banquet_refresh_token'

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  SUPER_ADMIN: [
    'dashboard_view',
    'booking_view',
    'booking_create',
    'booking_update',
    'booking_delete',
    'calendar_view',
    'booking_history_view',
    'customer_manage',
    'payment_record',
    'payment_manage',
    'revenue_reports_view',
    'staff_manage',
    'services_settings_manage',
  ],
  STAFF: [
    'calendar_view',
    'booking_view',
    'booking_create',
    'booking_update',
    'booking_history_view',
    'customer_manage',
    'payment_record',
  ],
}

export function getPermissionsForRole(role: UserRole): Permission[] {
  return ROLE_PERMISSIONS[role] ?? []
}

export function roleHasPermission(role: UserRole, permission: Permission): boolean {
  return getPermissionsForRole(role).includes(permission)
}

function getJwtSecretBytes(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    'dev-only-change-this-secret-key-at-least-32-chars'
  return new TextEncoder().encode(secret)
}

export function hashPassword(plain: string): string {
  const salt = randomBytes(16).toString('hex')
  const derived = scryptSync(plain, salt, 64).toString('hex')
  return `scrypt$${salt}$${derived}`
}

export function verifyPassword(plain: string, storedHash: string): boolean {
  if (!storedHash.startsWith('scrypt$')) {
    return false
  }
  const parts = storedHash.split('$')
  if (parts.length !== 3) return false
  const [, salt, hexKey] = parts
  const expected = Buffer.from(hexKey, 'hex')
  const actual = scryptSync(plain, salt, 64)
  if (expected.length !== actual.length) return false
  return timingSafeEqual(expected, actual)
}

export async function issueAccessToken(
  userId: string,
  email: string,
  role: UserRole,
): Promise<{ token: string; expiresIn: number }> {
  const ttl = Number(process.env.ACCESS_TOKEN_TTL_SECS || '900')
  const token = await new SignJWT({
    email,
    role,
    permissions: getPermissionsForRole(role),
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${ttl}s`)
    .sign(getJwtSecretBytes())

  return { token, expiresIn: ttl }
}

export function generateRefreshToken(): string {
  return randomBytes(32).toString('hex')
}

export function hashRefreshToken(raw: string): string {
  return createHash('sha256').update(raw).digest('hex')
}

export interface AuthenticatedContext {
  id: string
  email: string
  full_name: string
  role: UserRole
  permissions: Permission[]
}

export async function requireAuth(
  req: NextRequest,
  requiredPermission?: Permission,
): Promise<AuthenticatedContext> {
  const authHeader = req.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw unauthorized('Missing Authorization header')
  }

  const token = authHeader.slice('Bearer '.length).trim()
  let sub: string
  try {
    const verified = await jwtVerify(token, getJwtSecretBytes())
    if (!verified.payload.sub) {
      throw unauthorized('Invalid access token')
    }
    sub = verified.payload.sub
  } catch {
    throw unauthorized('Invalid or expired access token')
  }

  const user = await queryOne<{
    id: string
    email: string
    full_name: string
    role: UserRole
    is_active: boolean
  }>(
    'SELECT id, email, full_name, role, is_active FROM users WHERE id = $1',
    [sub],
  )

  if (!user) {
    throw unauthorized('Account no longer exists')
  }
  if (!user.is_active) {
    throw forbidden('Account has been deactivated')
  }

  if (requiredPermission && !roleHasPermission(user.role, requiredPermission)) {
    throw forbidden('You do not have permission to perform this action')
  }

  return {
    id: user.id,
    email: user.email,
    full_name: user.full_name,
    role: user.role,
    permissions: getPermissionsForRole(user.role),
  }
}

// In-memory sliding-window login rate limiter (5 attempts / 60s)
const globalForLimiter = globalThis as unknown as {
  __banquetLoginLimiter?: Map<string, number[]>
}
const loginAttempts =
  globalForLimiter.__banquetLoginLimiter ?? new Map<string, number[]>()
globalForLimiter.__banquetLoginLimiter = loginAttempts

export function checkLoginRateLimit(key: string) {
  const now = Date.now()
  const windowMs = 60_000
  const maxAttempts = 5
  const existing = (loginAttempts.get(key) ?? []).filter(
    (ts) => now - ts < windowMs,
  )
  if (existing.length >= maxAttempts) {
    throw tooManyRequests(
      'Too many login attempts. Please wait a minute before trying again.',
    )
  }
  existing.push(now)
  loginAttempts.set(key, existing)
}

export function clearLoginRateLimit(key: string) {
  loginAttempts.delete(key)
}

export async function recordAuditEvent(params: {
  action: string
  actorId?: string | null
  actorEmail: string
  actorName: string
  actorRole?: UserRole | null
  entityType: string
  entityId?: string | null
  summary: string
  metadata?: Record<string, unknown>
  ipAddress?: string | null
}) {
  try {
    await db.query(
      `INSERT INTO audit_logs
         (action, actor_id, actor_email, actor_name, actor_role, entity_type, entity_id, summary, metadata, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        params.action,
        params.actorId ?? null,
        params.actorEmail,
        params.actorName,
        params.actorRole ?? null,
        params.entityType,
        params.entityId ?? null,
        params.summary,
        JSON.stringify(params.metadata ?? {}),
        params.ipAddress ?? null,
      ],
    )
  } catch (err) {
    console.error('[AuditLog]', err)
  }
}

/**
 * Ensures seeded dev accounts exist and use `scrypt$` hashes compatible with Node.js.
 */
export async function ensureDevSeedUsers() {
  const defaults: Array<{
    email: string
    fullName: string
    password: string
    role: UserRole
  }> = [
    {
      email: 'admin@aureliabanquets.com',
      fullName: 'Aurelia Super Admin',
      password: 'Admin@12345',
      role: 'SUPER_ADMIN',
    },
    {
      email: 'staff@aureliabanquets.com',
      fullName: 'Venue Coordinator',
      password: 'Staff@12345',
      role: 'STAFF',
    },
  ]

  for (const item of defaults) {
    const existing = await queryOne<{ id: string; password_hash: string }>(
      'SELECT id, password_hash FROM users WHERE LOWER(email) = $1',
      [item.email],
    )
    if (!existing) {
      await db.query(
        `INSERT INTO users (email, full_name, password_hash, role, is_active)
         VALUES ($1, $2, $3, $4, TRUE)`,
        [item.email, item.fullName, hashPassword(item.password), item.role],
      )
    } else if (!existing.password_hash.startsWith('scrypt$')) {
      // Upgrade legacy Rust argon2id dev seed hash to Node scrypt hash
      await db.query(
        'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
        [hashPassword(item.password), existing.id],
      )
    }
  }
}
