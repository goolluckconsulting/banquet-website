import { useCallback, useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { cn } from '@/design-system'
import { apiClient } from '@/services/apiClient'

interface NotificationItem {
  id: string
  notification_type: string
  title: string
  message: string
  is_read: boolean
  created_at: string
}

interface NotificationListResponse {
  unread_count: number
  items: NotificationItem[]
}

export function NotificationBell() {
  const [open, setOpen] = useState(false)
  const [data, setData] = useState<NotificationListResponse>({
    unread_count: 0,
    items: [],
  })
  const containerRef = useRef<HTMLDivElement>(null)

  const loadNotifications = useCallback(async () => {
    try {
      const res = await apiClient.get<NotificationListResponse>('/notifications')
      setData(res)
    } catch {
      // Ignore transient polling failures
    }
  }, [])

  useEffect(() => {
    void loadNotifications()
    const timer = window.setInterval(() => {
      void loadNotifications()
    }, 30000)
    return () => window.clearInterval(timer)
  }, [loadNotifications])

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const handleMarkRead = async (id: string) => {
    await apiClient.patch(`/notifications/${id}/read`)
    void loadNotifications()
  }

  const handleMarkAllRead = async () => {
    await apiClient.post('/notifications/read-all')
    void loadNotifications()
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((p) => !p)
          void loadNotifications()
        }}
        aria-label="Notifications"
        className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 cursor-pointer"
      >
        <Bell className="h-4 w-4" />
        {data.unread_count > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
            {data.unread_count > 9 ? '9+' : data.unread_count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-96">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              Notifications ({data.unread_count} unread)
            </span>
            {data.unread_count > 0 && (
              <button
                type="button"
                onClick={() => void handleMarkAllRead()}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
            {data.items.length === 0 ? (
              <p className="p-6 text-center text-xs text-slate-500">
                No notifications yet.
              </p>
            ) : (
              data.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void handleMarkRead(item.id)}
                  className={cn(
                    'block w-full px-4 py-3 text-left transition hover:bg-slate-50 cursor-pointer',
                    !item.is_read && 'bg-amber-50/50',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">
                      {item.title}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {item.message}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
