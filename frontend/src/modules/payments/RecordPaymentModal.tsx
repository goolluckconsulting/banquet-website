import { useEffect, useState, type FormEvent } from 'react'
import { Button, DatePicker, Input, Modal, Select, useToast } from '@/design-system'
import { ApiError } from '@/types/api'
import { paymentService } from './paymentService'
import type { PaymentMethod, PaymentRecord } from './types'

function toIsoDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

interface RecordPaymentModalProps {
  open: boolean
  onClose: () => void
  bookingId: string
  bookingNumber: string
  remainingBalance: number
  onRecorded: (payment: PaymentRecord) => void
}

export function RecordPaymentModal({
  open,
  onClose,
  bookingId,
  bookingNumber,
  remainingBalance,
  onRecorded,
}: RecordPaymentModalProps) {
  const { toast } = useToast()

  const [amount, setAmount] = useState('')
  const [paymentDate, setPaymentDate] = useState<Date | null>(new Date())
  const [method, setMethod] = useState<PaymentMethod>('CASH')
  const [reference, setReference] = useState('')
  const [notes, setNotes] = useState('')
  const [idempotencyKey, setIdempotencyKey] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    setAmount(remainingBalance > 0 ? String(remainingBalance) : '')
    setPaymentDate(new Date())
    setMethod('CASH')
    setReference('')
    setNotes('')
    setError('')
    setIdempotencyKey(
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    )
  }, [open, remainingBalance])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const numAmount = Number(amount)
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      setError('Payment amount must be greater than zero.')
      return
    }
    if (numAmount > remainingBalance + 0.01) {
      setError(
        `Amount cannot exceed remaining balance (₹${remainingBalance.toLocaleString()}).`,
      )
      return
    }
    if (!paymentDate) {
      setError('Please select a payment date.')
      return
    }
    if (method !== 'CASH' && !reference.trim()) {
      setError('Transaction reference is required for UPI and Bank Transfer.')
      return
    }

    setError('')
    setSubmitting(true)
    try {
      const payment = await paymentService.recordPayment({
        booking_id: bookingId,
        amount: numAmount,
        payment_date: toIsoDate(paymentDate),
        payment_method: method,
        transaction_reference: reference.trim() || undefined,
        notes: notes.trim() || undefined,
        idempotency_key: idempotencyKey,
      })
      toast({
        title: 'Payment Recorded',
        description: `Receipt ${payment.receipt_number} for ₹${payment.amount.toLocaleString()}`,
        variant: 'success',
      })
      onRecorded(payment)
      onClose()
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to record payment.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title={`Record Payment · ${bookingNumber}`}
      description={`Remaining balance: ₹${remainingBalance.toLocaleString()}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Amount (₹)"
            type="number"
            min={0.01}
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            helperText="Supports partial or full payment"
          />
          <DatePicker
            label="Payment Date"
            required
            value={paymentDate}
            onChange={setPaymentDate}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Payment Method"
            required
            value={method}
            onChange={(e) => setMethod(e.target.value as PaymentMethod)}
            options={[
              { label: 'CASH', value: 'CASH' },
              { label: 'PERSONAL_UPI', value: 'PERSONAL_UPI' },
              { label: 'BANK_TRANSFER', value: 'BANK_TRANSFER' },
            ]}
          />
          <Input
            label="Transaction Reference"
            placeholder={
              method === 'CASH' ? 'Optional receipt ref' : 'UTR / UPI Ref #'
            }
            required={method !== 'CASH'}
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
        </div>

        <Input
          label="Notes"
          placeholder="Received from customer / installment note..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={submitting}>
            Save Payment
          </Button>
        </div>
      </form>
    </Modal>
  )
}
