import { NextResponse } from 'next/server'
import { query } from '@/server/db'
import { handleApiError } from '@/server/errors'

export async function GET() {
  try {
    await query('SELECT 1')
    return NextResponse.json({
      status: 'ok',
      service: 'banquet-nextjs',
      version: '0.2.0',
      database: 'connected',
      timestamp: new Date().toISOString(),
    })
  } catch (err) {
    return handleApiError(err)
  }
}
