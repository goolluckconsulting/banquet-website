import { useCallback, useEffect, useState } from 'react'
import {
  AlertTriangle,
  CreditCard,
  FileText,
  Plus,
  Settings,
  Wallet,
} from 'lucide-react'
import {
  Button,
  KpiCard,
  Select,
  StatusBadge,
  Table,
  useToast,
  type BadgeStatus,
  type TableColumn,
} from '@/design-system'
import { bookingService } from '@/modules/bookings/bookingService'
import type { Booking } from '@/modules/bookings/types'
import { ApiError } from '@/types/api'
import { PaymentReceiptModal } from './PaymentReceiptModal'
import { RecordPaymentModal } from './RecordPaymentModal'
import { ScheduleConfigModal } from './ScheduleConfigModal'
import { paymentService } from './paymentService'
import type {
  BookingPaymentSummary,
  InstallmentStatus,
  InstallmentView,
  PaymentReceipt,
  PaymentRecord,
} from './types'

function mapInstallmentBadge(status: InstallmentStatus): BadgeStatus {
  switch (status) {
    case 'PAID':
      return 'confirmed'
    case 'OVERDUE':
      return 'cancelled'
    case 'PARTIAL':
      return 'in_progress'
    case 'PENDING':
    default:
      return 'pending'
  }
}

export function PaymentsWorkspace({
  canConfigureSchedule = false,
}: {
  canConfigureSchedule?: boolean
}) {
  const { toast } = useToast()

  const [bookings, setBookings] = useState<Booking[]>([])
  const [selectedBookingId, setSelectedBookingId] = useState('')
  const [summary, setSummary] = useState<BookingPaymentSummary | null>(null)
  const [loading, setLoading] = useState(true)

  const [recordOpen, setRecordOpen] = useState(false)
  const [configOpen, setConfigOpen] = useState(false)
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null)

  const loadBookings = useCallback(async () => {
    try {
      const list = await bookingService.listBookings()
      const active = list.filter((b) => b.status !== 'CANCELLED')
      setBookings(active)
      if (active.length > 0 && !selectedBookingId) {
        setSelectedBookingId(active[0].id)
      }
    } catch (err) {
      toast({
        title: 'Could not load bookings',
        description: err instanceof ApiError ? err.message : 'Error',
        variant: 'error',
      })
    }
  }, [selectedBookingId, toast])

  const loadPaymentSummary = useCallback(
    async (bookingId: string) => {
      if (!bookingId) {
        setSummary(null)
        setLoading(false)
        return
      }
      setLoading(true)
      try {
        const res = await paymentService.getBookingPayments(bookingId)
        setSummary(res)
      } catch (err) {
        toast({
          title: 'Failed to load payment schedule',
          description: err instanceof ApiError ? err.message : 'Error',
          variant: 'error',
        })
      } finally {
        setLoading(false)
      }
    },
    [toast],
  )

  useEffect(() => {
    void loadBookings()
  }, [loadBookings])

  useEffect(() => {
    if (selectedBookingId) {
      void loadPaymentSummary(selectedBookingId)
    } else {
      setLoading(false)
    }
  }, [loadPaymentSummary, selectedBookingId])

  const handleOpenReceipt = async (paymentId: string) => {
    try {
      const r = await paymentService.getReceipt(paymentId)
      setReceipt(r)
    } catch (err) {
      toast({
        title: 'Could not load receipt',
        description: err instanceof ApiError ? err.message : 'Error',
        variant: 'error',
      })
    }
  }

  const installmentColumns: TableColumn<InstallmentView>[] = [
    {
      key: 'label',
      header: 'Installment',
      render: (i) => (
        <div>
          <p className="font-medium text-slate-900">{i.label}</p>
          <p className="text-xs text-slate-500">{i.percentage}% of total</p>
        </div>
      ),
    },
    {
      key: 'due_date',
      header: 'Due Date',
      render: (i) => i.due_date,
    },
    {
      key: 'scheduled',
      header: 'Scheduled',
      align: 'right',
      render: (i) => `₹${i.scheduled_amount.toLocaleString()}`,
    },
    {
      key: 'paid',
      header: 'Paid',
      align: 'right',
      render: (i) => (
        <span className="font-medium text-emerald-700">
          ₹{i.paid_amount.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (i) => (
        <StatusBadge status={mapInstallmentBadge(i.status)} label={i.status} />
      ),
    },
  ]

  const paymentColumns: TableColumn<PaymentRecord>[] = [
    {
      key: 'receipt',
      header: 'Receipt #',
      render: (p) => (
        <span className="font-semibold text-slate-900">{p.receipt_number}</span>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (p) => p.payment_date,
    },
    {
      key: 'method',
      header: 'Method',
      render: (p) => (
        <div>
          <p className="font-medium text-slate-800">{p.payment_method}</p>
          {p.transaction_reference && (
            <p className="text-xs text-slate-500">
              Ref: {p.transaction_reference}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'received_by',
      header: 'Received By',
      render: (p) => p.received_by_name,
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (p) => (
        <span className="font-semibold text-emerald-700">
          ₹{p.amount.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Receipt',
      align: 'right',
      render: (p) => (
        <Button
          variant="outline"
          size="sm"
          leftIcon={<FileText className="h-3.5 w-3.5" />}
          onClick={() => void handleOpenReceipt(p.id)}
        >
          View
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Selector & Actions */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="w-full max-w-md">
          <Select
            label="Select Active Booking"
            placeholder="Choose a booking"
            value={selectedBookingId}
            onChange={(e) => setSelectedBookingId(e.target.value)}
            options={bookings.map((b) => ({
              label: `${b.booking_number} · ${b.customer_name} (${b.event_date})`,
              value: b.id,
            }))}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canConfigureSchedule && (
            <Button
              variant="outline"
              leftIcon={<Settings className="h-4 w-4" />}
              onClick={() => setConfigOpen(true)}
            >
              Configure Default Schedule
            </Button>
          )}
          {summary && summary.remaining_balance > 0 && (
            <Button
              variant="primary"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => setRecordOpen(true)}
            >
              Record Payment
            </Button>
          )}
        </div>
      </div>

      {summary && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              title="Total Booking"
              value={`₹${summary.total_amount.toLocaleString()}`}
              icon={<Wallet className="h-4 w-4" />}
            />
            <KpiCard
              title="Total Received"
              value={`₹${summary.total_paid.toLocaleString()}`}
              icon={<CreditCard className="h-4 w-4" />}
            />
            <KpiCard
              title="Remaining Balance"
              value={`₹${summary.remaining_balance.toLocaleString()}`}
              icon={<Wallet className="h-4 w-4" />}
            />
            <KpiCard
              title="Overdue Installments"
              value={summary.overdue_count}
              icon={<AlertTriangle className="h-4 w-4" />}
            />
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Payment Schedule &amp; Due Dates
            </h3>
            <Table
              columns={installmentColumns}
              data={summary.installments}
              getRowKey={(i) => i.id}
              loading={loading}
            />
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Immutable Payment Ledger &amp; Receipts
            </h3>
            <Table
              columns={paymentColumns}
              data={summary.payments}
              getRowKey={(p) => p.id}
              loading={loading}
              emptyTitle="No payments recorded yet"
              emptyDescription="Use Record Payment to log cash, personal UPI, or bank transfer receipts."
            />
          </div>
        </>
      )}

      {summary && (
        <RecordPaymentModal
          open={recordOpen}
          onClose={() => setRecordOpen(false)}
          bookingId={summary.booking_id}
          bookingNumber={summary.booking_number}
          remainingBalance={summary.remaining_balance}
          onRecorded={() => void loadPaymentSummary(summary.booking_id)}
        />
      )}

      <ScheduleConfigModal
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        onSaved={() => {
          if (selectedBookingId) void loadPaymentSummary(selectedBookingId)
        }}
      />

      <PaymentReceiptModal
        receipt={receipt}
        onClose={() => setReceipt(null)}
      />
    </div>
  )
}
