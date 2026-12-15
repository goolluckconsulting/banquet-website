import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { handleApiError } from '@/server/errors'

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth(req, 'revenue_reports_view')
    return NextResponse.json({
      authorized_role: auth.role,
      scope: 'confidential_revenue_reports',
      message: 'Access granted to SUPER_ADMIN',
    })
  } catch (err) {
    return handleApiError(err)
  }
}
