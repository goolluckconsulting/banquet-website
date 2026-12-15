import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { db } from '@/server/db'
import { handleApiError } from '@/server/errors'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAuth(req, 'calendar_view')
    const { id } = await params
    await db.query('UPDATE notifications SET is_read = TRUE WHERE id = $1', [id])
    return NextResponse.json({ ok: true })
  } catch (err) {
    return handleApiError(err)
  }
}
