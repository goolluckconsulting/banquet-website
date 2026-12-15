import { NextResponse, type NextRequest } from 'next/server'
import { REFRESH_COOKIE_NAME, hashRefreshToken } from '@/server/auth'
import { db } from '@/server/db'

export async function POST(req: NextRequest) {
  const raw = req.cookies.get(REFRESH_COOKIE_NAME)?.value
  if (raw) {
    await db.query(
      'UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1 AND revoked_at IS NULL',
      [hashRefreshToken(raw)],
    )
  }

  const res = NextResponse.json({ message: 'Logged out successfully' })
  res.cookies.set(REFRESH_COOKIE_NAME, '', {
    path: '/api/v1/auth',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: 0,
  })
  return res
}
