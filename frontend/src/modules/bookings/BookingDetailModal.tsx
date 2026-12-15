import { useEffect, useState } from 'react'
import { Calendar, Clock, History, MapPin, Phone, Users } from 'lucide-react'
import { Button, Modal, SkeletonText, StatusBadge, type BadgeStatus } from '@/design-system'
import { bookingService } from './bookingService'
import type { Booking, BookingActivityLog, BookingStatus } from './types'

export function mapBookingStatusToBadge(status: BookingStatus): BadgeStatus {
  switch (status) {
    case 'CONFIRMED':
      return 'confirmed'
    case 'COMPLETED':
      return 'completed'
    case 'CANCELLED':
      return 'cancelled'
    case 'TENTATIVE':
      return 'pending'
    case 'ENQUIRY':
    default:
      return 'draft'
  }
}

interface BookingDetailModalProps {
  booking: Booking | null
  onClose: () => void
  onEdit?: (booking: Booking) => void
}

export function BookingDetailModal({
  booking,
  onClose,
  onEdit,
}: BookingDetailModalProps) {
  const [history, setHistory] = useState<BookingActivityLog[]>([])
  const [loadingHistory, setLoadingHistory] = useState(false)

  useEffect(() => {
    if (!booking) return
    let active = true
    setLoadingHistory(true)
    bookingService
      .getHistory(booking.id)
      .then((logs) => {
        if (active) setHistory(logs)
      })
      .catch(() => {
        if (active) setHistory([])
      })
      .finally(() => {
        if (active) setLoadingHistory(false)
      })
    return () => {
      active = false
    }
  }, [booking])

  return (
    <Modal
      open={Boolean(booking)}
      onClose={onClose}
      size="lg"
      title={booking ? `Booking ${booking.booking_number}` : 'Booking Details'}
      description={booking ? `${booking.event_type} · ${booking.hall_name}` : undefined}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {booking && booking.status !== 'CANCELLED' && onEdit && (
            <Button
              variant="primary"
              onClick={() => {
                onClose()
                onEdit(booking)
              }}
            >
              Edit Booking
            </Button>
          )}
        </>
      }
    >
      {booking && (
        <div className="space-y-6 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <p className="text-xs text-slate-500">Customer</p>
              <p className="font-semibold text-slate-900">{booking.customer_name}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
                <Phone className="h-3.5 w-3.5" />
                {booking.customer_mobile}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                {booking.customer_address}
              </p>
            </div>
            <StatusBadge
              status={mapBookingStatusToBadge(booking.status)}
              label={booking.status}
            />
          </div>

          {booking.status === 'CANCELLED' && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
              <p className="font-semibold">Booking Cancelled (History Preserved)</p>
              <p className="mt-1">
                Reason: {booking.cancellation_reason ?? 'Not specified'}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5" /> Event Date
              </p>
              <p className="mt-1 font-semibold text-slate-900">{booking.event_date}</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" /> Timing
              </p>
              <p className="mt-1 font-semibold text-slate-900">
                {booking.start_time.slice(0, 5)} – {booking.end_time.slice(0, 5)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <Users className="h-3.5 w-3.5" /> Guest Count
              </p>
              <p className="mt-1 font-semibold text-slate-900">
                {booking.guest_count} Guests
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div>
              <p className="text-xs text-slate-500">Total Amount</p>
              <p className="mt-1 text-base font-bold text-slate-900">
                ₹{booking.total_amount.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Advance Paid</p>
              <p className="mt-1 text-base font-bold text-emerald-700">
                ₹{booking.advance_amount.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Remaining</p>
              <p className="mt-1 text-base font-bold text-amber-700">
                ₹{booking.remaining_amount.toLocaleString()}
              </p>
            </div>
          </div>

          {(booking.included_services.length > 0 ||
            booking.extra_services.length > 0 ||
            booking.special_instructions) && (
            <div className="space-y-3 rounded-xl border border-slate-200 p-4 text-xs">
              {booking.included_services.length > 0 && (
                <div>
                  <span className="font-semibold text-slate-700">
                    Included Services:{' '}
                  </span>
                  <span className="text-slate-600">
                    {booking.included_services.join(', ')}
                  </span>
                </div>
              )}
              {booking.extra_services.length > 0 && (
                <div>
                  <span className="font-semibold text-slate-700">
                    Extra Services:{' '}
                  </span>
                  <span className="text-slate-600">
                    {booking.extra_services.join(', ')}
                  </span>
                </div>
              )}
              {booking.special_instructions && (
                <div>
                  <span className="font-semibold text-slate-700">
                    Special Instructions:{' '}
                  </span>
                  <span className="text-slate-600">
                    {booking.special_instructions}
                  </span>
                </div>
              )}
            </div>
          )}

          <div>
            <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <History className="h-3.5 w-3.5" />
              Staff &amp; Admin Activity History
            </h3>
            {loadingHistory ? (
              <SkeletonText lines={3} />
            ) : (
              <div className="space-y-2.5">
                {history.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-800">
                        {log.action}
                        {log.previous_status && log.new_status
                          ? ` (${log.previous_status} → ${log.new_status})`
                          : log.new_status
                            ? ` (${log.new_status})`
                            : ''}
                      </p>
                      <p className="mt-0.5 text-slate-500">
                        By {log.actor_name} ({log.actor_role})
                      </p>
                    </div>
                    <span className="shrink-0 text-slate-400">
                      {new Date(log.created_at).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  )
}
