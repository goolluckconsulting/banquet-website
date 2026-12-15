import { Printer } from 'lucide-react'
import { Button, Modal } from '@/design-system'
import type { PaymentReceipt } from './types'

interface PaymentReceiptModalProps {
  receipt: PaymentReceipt | null
  onClose: () => void
}

export function PaymentReceiptModal({
  receipt,
  onClose,
}: PaymentReceiptModalProps) {
  return (
    <Modal
      open={Boolean(receipt)}
      onClose={onClose}
      size="md"
      title={receipt ? `Payment Receipt · ${receipt.receipt_number}` : 'Receipt'}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="primary"
            leftIcon={<Printer className="h-4 w-4" />}
            onClick={() => window.print()}
          >
            Print Receipt
          </Button>
        </>
      }
    >
      {receipt && (
        <div className="space-y-5 text-sm">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
            <p className="font-serif text-xl font-semibold text-slate-900">
              ABCX BANQUETS &amp; ESTATES
            </p>
            <p className="text-xs text-slate-500">
              Official Manual Payment Receipt
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-slate-500">Receipt Number</p>
              <p className="font-semibold text-slate-900">
                {receipt.receipt_number}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Payment Date</p>
              <p className="font-semibold text-slate-900">
                {receipt.payment.payment_date}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Booking Number</p>
              <p className="font-semibold text-slate-900">
                {receipt.booking_number}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Customer</p>
              <p className="font-semibold text-slate-900">
                {receipt.customer_name} ({receipt.customer_mobile})
              </p>
            </div>
            <div>
              <p className="text-slate-500">Event &amp; Venue</p>
              <p className="font-semibold text-slate-900">
                {receipt.event_type} · {receipt.hall_name}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Event Date</p>
              <p className="font-semibold text-slate-900">
                {receipt.event_date}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-emerald-800">
                Amount Received ({receipt.payment.payment_method})
              </span>
              <span className="text-xl font-bold text-emerald-900">
                ₹{receipt.payment.amount.toLocaleString()}
              </span>
            </div>
            {receipt.payment.transaction_reference && (
              <p className="mt-1 text-xs text-emerald-700">
                Ref: {receipt.payment.transaction_reference}
              </p>
            )}
            <p className="mt-1 text-xs text-emerald-700">
              Received by: {receipt.payment.received_by_name}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 p-3.5 text-xs">
            <div>
              <p className="text-slate-500">Total Booking</p>
              <p className="mt-0.5 font-semibold text-slate-900">
                ₹{receipt.total_booking_amount.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Total Paid</p>
              <p className="mt-0.5 font-semibold text-emerald-700">
                ₹{receipt.total_paid_amount.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Remaining Balance</p>
              <p className="mt-0.5 font-semibold text-amber-700">
                ₹{receipt.remaining_balance.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      )}
    </Modal>
  )
}
