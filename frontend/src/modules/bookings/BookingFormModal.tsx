import { useEffect, useState, type FormEvent } from 'react'
import { Button, DatePicker, Input, Modal, Select, TimePicker, useToast } from '@/design-system'
import { ApiError } from '@/types/api'
import { bookingService } from './bookingService'
import type { Booking, BookingStatus, Customer, Hall } from './types'

const INCLUDED_SERVICE_OPTIONS = [
  'Hall Lighting & AC',
  'Bridal Preparation Suite',
  'Valet Parking',
  'Basic Stage & Seating',
]

const EXTRA_SERVICE_OPTIONS = [
  'Bespoke Floral Mandap',
  'Live Chaat & Tandoor Counters',
  'DJ & Concert Sound System',
  'LED Backdrop Wall',
]

function parseLocalDate(isoDate: string): Date | null {
  const [y, m, d] = isoDate.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export interface InitialBookingSlot {
  hallId?: string
  eventDate?: Date
  startTime?: string
  endTime?: string
}

interface BookingFormModalProps {
  open: boolean
  onClose: () => void
  halls: Hall[]
  customers: Customer[]
  editingBooking?: Booking | null
  initialSlot?: InitialBookingSlot | null
  onSaved: (booking: Booking) => void
}

export function BookingFormModal({
  open,
  onClose,
  halls,
  customers,
  editingBooking,
  initialSlot,
  onSaved,
}: BookingFormModalProps) {
  const { toast } = useToast()
  const isEditing = Boolean(editingBooking)

  const [customerId, setCustomerId] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerMobile, setCustomerMobile] = useState('')
  const [customerAddress, setCustomerAddress] = useState('')

  const [eventType, setEventType] = useState('Wedding Ceremony')
  const [eventDate, setEventDate] = useState<Date | null>(new Date())
  const [startTime, setStartTime] = useState('17:00')
  const [endTime, setEndTime] = useState('23:00')
  const [hallId, setHallId] = useState('')
  const [guestCount, setGuestCount] = useState('250')
  const [specialInstructions, setSpecialInstructions] = useState('')

  const [totalAmount, setTotalAmount] = useState('250000')
  const [advanceAmount, setAdvanceAmount] = useState('50000')
  const [advancePaymentMethod, setAdvancePaymentMethod] = useState<
    'CASH' | 'PERSONAL_UPI' | 'BANK_TRANSFER'
  >('CASH')
  const [advanceTransactionRef, setAdvanceTransactionRef] = useState('')

  const [includedServices, setIncludedServices] = useState<string[]>([
    'Hall Lighting & AC',
    'Valet Parking',
  ])
  const [extraServices, setExtraServices] = useState<string[]>([])
  const [status, setStatus] = useState<Exclude<BookingStatus, 'CANCELLED'>>('ENQUIRY')
  const [tentativeExpiryHours, setTentativeExpiryHours] = useState('48')

  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    setError('')
    if (editingBooking) {
      setCustomerId(editingBooking.customer_id)
      setCustomerName(editingBooking.customer_name)
      setCustomerMobile(editingBooking.customer_mobile)
      setCustomerAddress(editingBooking.customer_address)
      setEventType(editingBooking.event_type)
      setEventDate(parseLocalDate(editingBooking.event_date))
      setStartTime(editingBooking.start_time.slice(0, 5))
      setEndTime(editingBooking.end_time.slice(0, 5))
      setHallId(editingBooking.hall_id)
      setGuestCount(String(editingBooking.guest_count))
      setSpecialInstructions(editingBooking.special_instructions ?? '')
      setTotalAmount(String(editingBooking.total_amount))
      setAdvanceAmount(String(editingBooking.advance_amount))
      setIncludedServices(editingBooking.included_services)
      setExtraServices(editingBooking.extra_services)
      setStatus(
        editingBooking.status === 'CANCELLED'
          ? 'ENQUIRY'
          : editingBooking.status,
      )
    } else {
      setCustomerId('')
      setCustomerName('')
      setCustomerMobile('')
      setCustomerAddress('')
      setEventType('Wedding Ceremony')
      setEventDate(initialSlot?.eventDate ?? new Date())
      setStartTime(initialSlot?.startTime ?? '17:00')
      setEndTime(initialSlot?.endTime ?? '23:00')
      setHallId(initialSlot?.hallId || halls[0]?.id || '')
      setGuestCount('250')
      setSpecialInstructions('')
      setTotalAmount('250000')
      setAdvanceAmount('50000')
      setAdvancePaymentMethod('CASH')
      setAdvanceTransactionRef('')
      setIncludedServices(['Hall Lighting & AC', 'Valet Parking'])
      setExtraServices([])
      setStatus('ENQUIRY')
      setTentativeExpiryHours('48')
    }
  }, [open, editingBooking, halls, initialSlot])

  const parsedTotal = Number(totalAmount)
  const parsedAdvance = Number(advanceAmount)
  const remainingAmount =
    Number.isFinite(parsedTotal) && Number.isFinite(parsedAdvance)
      ? Math.max(0, parsedTotal - parsedAdvance)
      : 0

  const toggleItem = (
    list: string[],
    setter: (next: string[]) => void,
    item: string,
  ) => {
    setter(
      list.includes(item) ? list.filter((i) => i !== item) : [...list, item],
    )
  }

  const handleSelectExistingCustomer = (id: string) => {
    setCustomerId(id)
    const found = customers.find((c) => c.id === id)
    if (found) {
      setCustomerName(found.full_name)
      setCustomerMobile(found.mobile)
      setCustomerAddress(found.address)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (!customerName.trim() || !customerMobile.trim() || !customerAddress.trim()) {
      setError('Customer name, mobile, and address are required.')
      return
    }
    if (!eventDate) {
      setError('Please select an event date.')
      return
    }
    if (endTime <= startTime) {
      setError('Event end time must be strictly after start time.')
      return
    }
    if (!hallId) {
      setError('Please select a banquet hall.')
      return
    }
    const guests = Number(guestCount)
    if (!Number.isInteger(guests) || guests <= 0) {
      setError('Guest count must be a positive whole number.')
      return
    }
    if (!Number.isFinite(parsedTotal) || parsedTotal < 0) {
      setError('Total booking amount must be 0 or greater.')
      return
    }
    if (!Number.isFinite(parsedAdvance) || parsedAdvance < 0) {
      setError('Advance amount must be 0 or greater.')
      return
    }
    if (parsedAdvance > parsedTotal) {
      setError('Advance amount cannot exceed total booking amount.')
      return
    }

    setError('')
    setSubmitting(true)
    try {
      const saved = editingBooking
        ? await bookingService.updateBooking(editingBooking.id, {
            customer_name: customerName.trim(),
            customer_mobile: customerMobile.trim(),
            customer_address: customerAddress.trim(),
            event_type: eventType.trim(),
            event_date: toIsoDate(eventDate),
            start_time: `${startTime}:00`,
            end_time: `${endTime}:00`,
            hall_id: hallId,
            guest_count: guests,
            special_instructions: specialInstructions.trim() || undefined,
            total_amount: parsedTotal,
            advance_amount: parsedAdvance,
            included_services: includedServices,
            extra_services: extraServices,
            status,
            tentative_expiry_hours:
              status === 'TENTATIVE'
                ? Math.max(1, Number(tentativeExpiryHours) || 48)
                : undefined,
          })
        : await bookingService.createBooking({
            customer_id: customerId || undefined,
            customer_name: customerName.trim(),
            customer_mobile: customerMobile.trim(),
            customer_address: customerAddress.trim(),
            event_type: eventType.trim(),
            event_date: toIsoDate(eventDate),
            start_time: `${startTime}:00`,
            end_time: `${endTime}:00`,
            hall_id: hallId,
            guest_count: guests,
            special_instructions: specialInstructions.trim() || undefined,
            total_amount: parsedTotal,
            advance_amount: parsedAdvance,
            included_services: includedServices,
            extra_services: extraServices,
            status,
            tentative_expiry_hours:
              status === 'TENTATIVE'
                ? Math.max(1, Number(tentativeExpiryHours) || 48)
                : undefined,
            advance_payment_method:
              parsedAdvance > 0 ? advancePaymentMethod : undefined,
            advance_transaction_reference:
              parsedAdvance > 0 && advanceTransactionRef.trim()
                ? advanceTransactionRef.trim()
                : undefined,
          })

      toast({
        title: isEditing ? 'Booking Updated' : 'Booking Created',
        description: `${saved.booking_number} saved successfully.`,
        variant: 'success',
      })
      onSaved(saved)
      onClose()
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to save booking.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={
        editingBooking
          ? `Edit Booking ${editingBooking.booking_number}`
          : 'Create New Booking'
      }
      description="Enter customer, event, financial, and service details."
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        {/* Customer Section */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Customer Information
          </h3>
          {!isEditing && customers.length > 0 && (
            <Select
              label="Existing Customer (Optional)"
              placeholder="Select existing customer or enter new below"
              value={customerId}
              onChange={(e) => handleSelectExistingCustomer(e.target.value)}
              options={customers.map((c) => ({
                label: `${c.full_name} (${c.mobile})`,
                value: c.id,
              }))}
            />
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Customer Name"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
            <Input
              label="Mobile Number"
              required
              value={customerMobile}
              onChange={(e) => setCustomerMobile(e.target.value)}
            />
            <Input
              label="Address"
              required
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
            />
          </div>
        </div>

        {/* Event Section */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Event Details
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Event Type"
              required
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              options={[
                { label: 'Wedding Ceremony', value: 'Wedding Ceremony' },
                { label: 'Grand Reception', value: 'Grand Reception' },
                { label: 'Engagement / Sangeet', value: 'Engagement / Sangeet' },
                { label: 'Corporate Gala', value: 'Corporate Gala' },
                { label: 'Milestone Celebration', value: 'Milestone Celebration' },
              ]}
            />
            <Select
              label="Banquet Hall"
              required
              placeholder="Select hall"
              value={hallId}
              onChange={(e) => setHallId(e.target.value)}
              options={halls.map((h) => ({
                label: `${h.name} (Cap: ${h.capacity})`,
                value: h.id,
              }))}
            />
            <Input
              label="Guest Count"
              type="number"
              min={1}
              required
              value={guestCount}
              onChange={(e) => setGuestCount(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <DatePicker
              label="Event Date"
              required
              value={eventDate}
              onChange={setEventDate}
            />
            <TimePicker
              label="Start Time"
              required
              value={startTime}
              onChange={setStartTime}
            />
            <TimePicker
              label="End Time"
              required
              value={endTime}
              onChange={setEndTime}
            />
            <Select
              label="Booking Status"
              required
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as Exclude<BookingStatus, 'CANCELLED'>)
              }
              options={[
                { label: 'ENQUIRY', value: 'ENQUIRY' },
                { label: 'TENTATIVE', value: 'TENTATIVE' },
                { label: 'CONFIRMED', value: 'CONFIRMED' },
                { label: 'COMPLETED', value: 'COMPLETED' },
              ]}
            />
          </div>

          {status === 'TENTATIVE' && (
            <div className="max-w-xs">
              <Input
                label="Tentative Hold Expiry (Hours)"
                type="number"
                min={1}
                max={720}
                value={tentativeExpiryHours}
                onChange={(e) => setTentativeExpiryHours(e.target.value)}
                helperText="Slot automatically releases if not confirmed in time"
              />
            </div>
          )}

          <Input
            label="Special Instructions"
            placeholder="Stage setup, dietary notes, VIP arrival..."
            value={specialInstructions}
            onChange={(e) => setSpecialInstructions(e.target.value)}
          />
        </div>

        {/* Financial Section */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Financial Summary
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Total Amount (₹)"
              type="number"
              min={0}
              step="0.01"
              required
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
            />
            <Input
              label="Advance Amount (₹)"
              type="number"
              min={0}
              step="0.01"
              required
              value={advanceAmount}
              onChange={(e) => setAdvanceAmount(e.target.value)}
            />
            <Input
              label="Remaining Amount (₹)"
              disabled
              value={remainingAmount.toFixed(2)}
              helperText="Calculated automatically"
            />
          </div>

          {!isEditing && parsedAdvance > 0 && (
            <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:grid-cols-2">
              <Select
                label="Advance Payment Method"
                value={advancePaymentMethod}
                onChange={(e) =>
                  setAdvancePaymentMethod(
                    e.target.value as 'CASH' | 'PERSONAL_UPI' | 'BANK_TRANSFER',
                  )
                }
                options={[
                  { label: 'Cash', value: 'CASH' },
                  { label: 'Personal UPI', value: 'PERSONAL_UPI' },
                  { label: 'Bank Transfer', value: 'BANK_TRANSFER' },
                ]}
              />
              <Input
                label="Transaction Reference"
                placeholder={
                  advancePaymentMethod === 'CASH'
                    ? 'Optional receipt reference'
                    : 'UTR / UPI Reference #'
                }
                value={advanceTransactionRef}
                onChange={(e) => setAdvanceTransactionRef(e.target.value)}
              />
            </div>
          )}
        </div>

        {/* Services Section */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Included Services
            </p>
            <div className="space-y-1.5 rounded-xl border border-slate-200 p-3">
              {INCLUDED_SERVICE_OPTIONS.map((item) => (
                <label
                  key={item}
                  className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={includedServices.includes(item)}
                    onChange={() =>
                      toggleItem(includedServices, setIncludedServices, item)
                    }
                    className="rounded border-slate-300"
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Extra Services
            </p>
            <div className="space-y-1.5 rounded-xl border border-slate-200 p-3">
              {EXTRA_SERVICE_OPTIONS.map((item) => (
                <label
                  key={item}
                  className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={extraServices.includes(item)}
                    onChange={() =>
                      toggleItem(extraServices, setExtraServices, item)
                    }
                    className="rounded border-slate-300"
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={submitting}>
            {isEditing ? 'Update Booking' : 'Create Booking'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
