import { useCallback, useEffect, useState } from 'react'
import { Ban, Edit3, Eye, Plus, Search } from 'lucide-react'
import {
  Button,
  ConfirmDialog,
  Input,
  Select,
  StatusBadge,
  Table,
  useToast,
  type TableColumn,
} from '@/design-system'
import { ApiError } from '@/types/api'
import { BookingDetailModal, mapBookingStatusToBadge } from './BookingDetailModal'
import { BookingFormModal } from './BookingFormModal'
import { bookingService } from './bookingService'
import type { Booking, BookingStatus, Customer, Hall } from './types'

export function BookingsWorkspace() {
  const { toast } = useToast()

  const [bookings, setBookings] = useState<Booking[]>([])
  const [halls, setHalls] = useState<Hall[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<BookingStatus | ''>('')
  const [hallFilter, setHallFilter] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null)
  const [viewingBooking, setViewingBooking] = useState<Booking | null>(null)
  const [cancellingBooking, setCancellingBooking] = useState<Booking | null>(null)
  const [cancelling, setCancelling] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [bList, hList, cList] = await Promise.all([
        bookingService.listBookings({
          search,
          status: statusFilter,
          hall_id: hallFilter,
        }),
        bookingService.listHalls(),
        bookingService.listCustomers(),
      ])
      setBookings(bList)
      setHalls(hList)
      setCustomers(cList)
    } catch (err) {
      toast({
        title: 'Failed to load bookings',
        description: err instanceof ApiError ? err.message : 'Backend error',
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }, [hallFilter, search, statusFilter, toast])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const handleConfirmCancel = async () => {
    if (!cancellingBooking) return
    setCancelling(true)
    try {
      const updated = await bookingService.cancelBooking(
        cancellingBooking.id,
        'Cancelled via Booking Management',
      )
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)))
      toast({
        title: 'Booking Cancelled',
        description: `${updated.booking_number} marked as CANCELLED (history preserved).`,
        variant: 'info',
      })
      setCancellingBooking(null)
    } catch (err) {
      toast({
        title: 'Cancellation failed',
        description: err instanceof ApiError ? err.message : 'Error',
        variant: 'error',
      })
    } finally {
      setCancelling(false)
    }
  }

  const columns: TableColumn<Booking>[] = [
    {
      key: 'booking_number',
      header: 'Booking #',
      sortable: true,
      sortValue: (b) => b.booking_number,
      render: (b) => (
        <div>
          <p className="font-semibold text-slate-900">{b.booking_number}</p>
          <p className="text-xs text-slate-500">{b.event_type}</p>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      sortable: true,
      sortValue: (b) => b.customer_name,
      render: (b) => (
        <div>
          <p className="font-medium text-slate-900">{b.customer_name}</p>
          <p className="text-xs text-slate-500">{b.customer_mobile}</p>
        </div>
      ),
    },
    {
      key: 'event_date',
      header: 'Event & Hall',
      sortable: true,
      sortValue: (b) => b.event_date,
      render: (b) => (
        <div>
          <p className="font-medium text-slate-900">
            {b.event_date} · {b.start_time.slice(0, 5)}–{b.end_time.slice(0, 5)}
          </p>
          <p className="text-xs text-slate-500">
            {b.hall_name} ({b.guest_count} guests)
          </p>
        </div>
      ),
    },
    {
      key: 'financials',
      header: 'Amount / Balance',
      align: 'right',
      sortable: true,
      sortValue: (b) => b.total_amount,
      render: (b) => (
        <div>
          <p className="font-semibold text-slate-900">
            ₹{b.total_amount.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500">
            Rem: ₹{b.remaining_amount.toLocaleString()}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (b) => (
        <StatusBadge
          status={mapBookingStatusToBadge(b.status)}
          label={b.status}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (b) => (
        <div className="flex justify-end gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setViewingBooking(b)}
            title="View & History"
          >
            <Eye className="h-4 w-4" />
          </Button>
          {b.status !== 'CANCELLED' && (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditingBooking(b)
                  setFormOpen(true)
                }}
                title="Edit Booking"
              >
                <Edit3 className="h-4 w-4" />
              </Button>
              {b.status !== 'COMPLETED' && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCancellingBooking(b)}
                  title="Cancel Booking"
                  className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                >
                  <Ban className="h-4 w-4" />
                </Button>
              )}
            </>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
          <Input
            placeholder="Search booking #, name, mobile..."
            leftIcon={<Search className="h-4 w-4" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as BookingStatus | '')
            }
            options={[
              { label: 'All Statuses', value: '' },
              { label: 'ENQUIRY', value: 'ENQUIRY' },
              { label: 'TENTATIVE', value: 'TENTATIVE' },
              { label: 'CONFIRMED', value: 'CONFIRMED' },
              { label: 'COMPLETED', value: 'COMPLETED' },
              { label: 'CANCELLED', value: 'CANCELLED' },
            ]}
          />
          <Select
            value={hallFilter}
            onChange={(e) => setHallFilter(e.target.value)}
            options={[
              { label: 'All Halls', value: '' },
              ...halls.map((h) => ({ label: h.name, value: h.id })),
            ]}
          />
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => {
            setEditingBooking(null)
            setFormOpen(true)
          }}
        >
          New Booking
        </Button>
      </div>

      <Table
        columns={columns}
        data={bookings}
        getRowKey={(b) => b.id}
        loading={loading}
        emptyTitle="No bookings match your filters"
        emptyDescription="Create a new booking or clear your search filters."
      />

      <BookingFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        halls={halls}
        customers={customers}
        editingBooking={editingBooking}
        onSaved={() => void loadData()}
      />

      <BookingDetailModal
        booking={viewingBooking}
        onClose={() => setViewingBooking(null)}
        onEdit={(b) => {
          setEditingBooking(b)
          setFormOpen(true)
        }}
      />

      <ConfirmDialog
        open={Boolean(cancellingBooking)}
        onClose={() => setCancellingBooking(null)}
        onConfirm={() => void handleConfirmCancel()}
        loading={cancelling}
        tone="danger"
        title={`Cancel Booking ${cancellingBooking?.booking_number ?? ''}?`}
        description="The booking will be marked as CANCELLED and its full financial & activity history will remain preserved."
        confirmLabel="Cancel Booking"
      />
    </div>
  )
}
