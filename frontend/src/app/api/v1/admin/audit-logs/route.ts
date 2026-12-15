import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { query } from '@/server/db'
import { handleApiError } from '@/server/errors'

export async function GET(req: NextRequest) {
  try {
    await requireAuth(req, 'staff_manage')
    const logs = await query(
      `SELECT id, user_id, email, success, failure_reason, ip_address, user_agent, created_at
       FROM login_audit_logs
       ORDER BY created_at DESC
       LIMIT 100`,
    )
    return NextResponse.json(logs)
  } catch (err) {
    return handleApiError(err)
  }
}
