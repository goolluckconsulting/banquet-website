import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { query } from '@/server/db'
import { handleApiError } from '@/server/errors'

export async function GET(req: NextRequest) {
  try {
    await requireAuth(req, 'booking_view')
    const halls = await query(
      'SELECT id, name, capacity, location, is_active FROM halls WHERE is_active = TRUE ORDER BY capacity DESC',
    )
    return NextResponse.json(halls)
  } catch (err) {
    return handleApiError(err)
  }
}
