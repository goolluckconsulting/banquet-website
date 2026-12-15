import { useCallback, useEffect, useState } from 'react'
import { Search, Shield } from 'lucide-react'
import {
  Button,
  Input,
  Select,
  StatusBadge,
  Table,
  useToast,
  type TableColumn,
} from '@/design-system'
import { apiClient } from '@/services/apiClient'
import { ApiError } from '@/types/api'

interface AuditLogItem {
  id: string
  action: string
  actor_email: string
  actor_name: string
  actor_role: string | null
  entity_type: string
  entity_id: string | null
  summary: string
  ip_address: string | null
  created_at: string
}

interface AuditLogPageResponse {
  items: AuditLogItem[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

const ACTION_OPTIONS = [
  { label: 'All Actions', value: '' },
  { label: 'LOGIN_SUCCESS', value: 'LOGIN_SUCCESS' },
  { label: 'LOGIN_FAILED', value: 'LOGIN_FAILED' },
  { label: 'BOOKING_CREATED', value: 'BOOKING_CREATED' },
  { label: 'BOOKING_UPDATED', value: 'BOOKING_UPDATED' },
  { label: 'BOOKING_CANCELLED', value: 'BOOKING_CANCELLED' },
  { label: 'PAYMENT_COLLECTED', value: 'PAYMENT_COLLECTED' },
  { label: 'PAYMENT_REVERSAL', value: 'PAYMENT_REVERSAL' },
  { label: 'SERVICE_PRICING_CHANGED', value: 'SERVICE_PRICING_CHANGED' },
  { label: 'USER_PERMISSION_CHANGED', value: 'USER_PERMISSION_CHANGED' },
]

export function AuditLogsWorkspace() {
  const { toast } = useToast()
  const [data, setData] = useState<AuditLogPageResponse | null>(null)
  const [action, setAction] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  const loadLogs = useCallback(async () => {
    setLoading(true)
    try {
      const qs = new URLSearchParams({
        page: String(page),
        page_size: '15',
      })
      if (action) qs.set('action', action)
      if (search.trim()) qs.set('search', search.trim())
      const res = await apiClient.get<AuditLogPageResponse>(
        `/admin/audit-events?${qs.toString()}`,
      )
      setData(res)
    } catch (err) {
      toast({
        title: 'Failed to load audit logs',
        description: err instanceof ApiError ? err.message : 'Error',
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }, [action, page, search, toast])

  useEffect(() => {
    void loadLogs()
  }, [loadLogs])

  const columns: TableColumn<AuditLogItem>[] = [
    {
      key: 'action',
      header: 'Event Action',
      render: (l) => (
        <StatusBadge
          status={
            l.action.includes('FAILED') ||
            l.action.includes('CANCELLED') ||
            l.action.includes('REVERSAL')
              ? 'cancelled'
              : 'confirmed'
          }
          label={l.action}
        />
      ),
    },
    {
      key: 'actor',
      header: 'Actor',
      render: (l) => (
        <div>
          <p className="font-medium text-slate-900">{l.actor_name}</p>
          <p className="text-xs text-slate-500">
            {l.actor_email} {l.actor_role ? `(${l.actor_role})` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'summary',
      header: 'Summary',
      render: (l) => <span className="text-slate-700">{l.summary}</span>,
    },
    {
      key: 'timestamp',
      header: 'Timestamp',
      render: (l) => (
        <span className="text-xs text-slate-500">
          {new Date(l.created_at).toLocaleString()}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Search Actor or Summary"
            placeholder="Email, booking number, receipt..."
            leftIcon={<Search className="h-4 w-4" />}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
          <Select
            label="Filter by Action"
            value={action}
            onChange={(e) => {
              setAction(e.target.value)
              setPage(1)
            }}
            options={ACTION_OPTIONS}
          />
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Shield className="h-4 w-4 text-emerald-600" />
          {data?.total ?? 0} total audit events
        </span>
      </div>

      <Table
        columns={columns}
        data={data?.items ?? []}
        getRowKey={(l) => l.id}
        loading={loading}
        emptyTitle="No audit events match your filter"
      />

      {data && data.total_pages > 1 && (
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-xs text-slate-600">
            Page {data.page} of {data.total_pages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= data.total_pages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
