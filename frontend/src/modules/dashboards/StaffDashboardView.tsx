import { useCallback, useEffect, useState } from 'react'
import { Calendar, Clock, Plus, RefreshCw, Users } from 'lucide-react'
import {
  Button,
  KpiCard,
  Select,
  StatusBadge,
  Table,
  type TableColumn,
} from '@/design-system'
import { mapBookingStatusToBadge } from '@/modules/bookings/BookingDetailModal'
import { BookingFormModal } from '@/modules/bookings/BookingFormModal'
import { bookingService } from '@/modules/bookings/bookingService'
import type { Customer, Hall } from '@/modules/bookings/types'
import { ApiError } from '@/types/api'
import { dashboardService } from './dashboardService'
import type { StaffDashboardData, StaffEventItem } from './types'

export function StaffDashboardView() {
  const [data, setData] = useState<StaffDashboardData | null>(null)
  const [halls, setHalls] = useState<Hall[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [hallId, setHallId] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [createOpen, setCreateOpen] = useState(false)

  const loadStaffDashboard = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [dash, hallList, custList] = await Promise.all([
        dashboardService.getStaffDashboard({
          hall_id: hallId || undefined,
          page,
          page_size: 8,
        }),
        bookingService.listHalls(),
        bookingService.listCustomers(),
      ])
      setData(dash)
      setHalls(hallList)
      setCustomers(custList)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to load staff operations dashboard.',
      )
    } finally {
      setLoading(false)
    }
  }, [hallId, page])

  useEffect(() => {
    void loadStaffDashboard()
  }, [loadStaffDashboard])

  const columns: TableColumn<StaffEventItem>[] = [
    {
      key: 'booking_number',
      header: 'Booking #',
      render: (e) => (
        <div>
          <p className="font-semibold text-stone-900">{e.booking_number}</p>
          <p className="text-xs text-stone-500">{e.event_type}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date & Time',
      render: (e) => (
        <div>
          <p className="font-medium text-stone-900">{e.event_date}</p>
          <p className="text-xs text-stone-500">
            {e.start_time.slice(0, 5)} – {e.end_time.slice(0, 5)}
          </p>
        </div>
      ),
    },
    {
      key: 'hall',
      header: 'Hall',
      render: (e) => e.hall_name,
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (e) => (
        <div>
          <p className="font-medium text-stone-900">{e.customer_name}</p>
          <p className="text-xs text-stone-500">{e.customer_mobile}</p>
        </div>
      ),
    },
    {
      key: 'guests',
      header: 'Guests',
      align: 'right',
      render: (e) => e.guest_count,
    },
    {
      key: 'status',
      header: 'Status',
      render: (e) => (
        <StatusBadge
          status={mapBookingStatusToBadge(e.status)}
          label={e.status}
        />
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4">
        <div className="w-64">
          <Select
            label="Filter by Hall"
            value={hallId}
            onChange={(e) => {
              setHallId(e.target.value)
              setPage(1)
            }}
            options={[
              { label: 'All Halls', value: '' },
              ...halls.map((h) => ({ label: h.name, value: h.id })),
            ]}
          />
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw className="h-4 w-4" />}
            onClick={() => void loadStaffDashboard()}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            className="bg-teal-600 hover:bg-teal-700"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setCreateOpen(true)}
          >
            New Booking
          </Button>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={() => void loadStaffDashboard()}>
            Retry
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          loading={loading}
          title="Today's Events"
          value={data?.summary.todays_count ?? 0}
          icon={<Clock className="h-4 w-4" />}
        />
        <KpiCard
          loading={loading}
          title="Upcoming Events"
          value={data?.summary.upcoming_total ?? 0}
          icon={<Calendar className="h-4 w-4" />}
        />
        <KpiCard
          loading={loading}
          title="Registered Customers"
          value={data?.summary.total_customers ?? 0}
          icon={<Users className="h-4 w-4" />}
        />
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-stone-900">
          Today&apos;s Scheduled Events
        </h2>
        <Table
          columns={columns}
          data={data?.todays_events ?? []}
          getRowKey={(e) => e.id}
          loading={loading}
          emptyTitle="No events scheduled today"
          emptyDescription="Upcoming bookings are listed below."
        />
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-stone-900">
          Upcoming Events
        </h2>
        <Table
          columns={columns}
          data={data?.upcoming_events ?? []}
          getRowKey={(e) => e.id}
          loading={loading}
          emptyTitle="No upcoming events"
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
            <span className="text-xs text-stone-600">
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

      <BookingFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        halls={halls}
        customers={customers}
        onSaved={() => void loadStaffDashboard()}
      />
    </div>
  )
}
