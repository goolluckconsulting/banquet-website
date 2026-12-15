import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { db } from '@/server/db'
import { handleApiError } from '@/server/errors'

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req, 'calendar_view')
    await db.query(
      'UPDATE notifications SET is_read = TRUE WHERE (target_role IS NULL OR target_role = $1::user_role) AND is_read = FALSE',
      [auth.role],
    )
    return NextResponse.json({ ok: true })
  } catch (err) {
    return handleApiError(err)
  }
}
