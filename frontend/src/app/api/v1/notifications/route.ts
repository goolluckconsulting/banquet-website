import { NextResponse, type NextRequest } from 'next/server'
import { requireAuth } from '@/server/auth'
import { query } from '@/server/db'
import { handleApiError } from '@/server/errors'
import { syncDynamicAlerts } from '@/server/notifications'

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth(req, 'calendar_view')
    await syncDynamicAlerts()

    const items = await query<{
      id: string
      notification_type: string
      title: string
      message: string
      entity_type: string | null
      entity_id: string | null
      target_role: string | null
      is_read: boolean
      created_at: string
    }>(
      `SELECT id, notification_type, title, message, entity_type, entity_id,
              target_role::text AS target_role, is_read, created_at
       FROM notifications
       WHERE target_role IS NULL OR target_role = $1::user_role
       ORDER BY created_at DESC
       LIMIT 40`,
      [auth.role],
    )

    return NextResponse.json({
      unread_count: items.filter((n) => !n.is_read).length,
      items,
    })
  } catch (err) {
    return handleApiError(err)
  }
}
