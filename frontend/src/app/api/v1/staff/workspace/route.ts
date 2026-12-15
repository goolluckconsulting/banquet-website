import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { handleApiError } from '@/server/errors'

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth(req, 'calendar_view')
    return NextResponse.json({
      user_id: auth.id,
      role: auth.role,
      permissions: auth.permissions,
    })
  } catch (err) {
    return handleApiError(err)
  }
}
