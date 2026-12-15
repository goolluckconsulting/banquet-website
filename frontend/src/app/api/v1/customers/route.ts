import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { query } from '@/server/db'
import { handleApiError } from '@/server/errors'

export async function GET(req: NextRequest) {
  try {
    await requireAuth(req, 'customer_manage')
    const customers = await query(
      'SELECT id, full_name, mobile, address, created_at FROM customers ORDER BY created_at DESC LIMIT 200',
    )
    return NextResponse.json(customers)
  } catch (err) {
    return handleApiError(err)
  }
}
