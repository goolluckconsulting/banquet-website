export type PaymentMethod = 'CASH' | 'PERSONAL_UPI' | 'BANK_TRANSFER'

export type InstallmentStatus = 'PAID' | 'PARTIAL' | 'PENDING' | 'OVERDUE'

export interface ScheduleTemplateItem {
  id: string
  label: string
  percentage: number
  days_before_event: number
  is_at_booking: boolean
  sort_order: number
}

export interface InstallmentView {
  id: string
  booking_id: string
  installment_number: number
  label: string
  percentage: number
  scheduled_amount: number
  paid_amount: number
  remaining_amount: number
  due_date: string
  status: InstallmentStatus
}

export interface PaymentRecord {
  id: string
  receipt_number: string
  booking_id: string
  amount: number
  payment_date: string
  payment_method: PaymentMethod
  transaction_reference: string | null
  received_by: string
  received_by_name: string
  notes: string | null
  idempotency_key: string
  created_at: string
}

export interface BookingPaymentSummary {
  booking_id: string
  booking_number: string
  customer_name: string
  total_amount: number
  total_paid: number
  remaining_balance: number
  overdue_count: number
  installments: InstallmentView[]
  payments: PaymentRecord[]
}

export interface RecordPaymentPayload {
  booking_id: string
  amount: number
  payment_date: string
  payment_method: PaymentMethod
  transaction_reference?: string
  notes?: string
  idempotency_key: string
}

export interface PaymentReceipt {
  receipt_number: string
  payment: PaymentRecord
  booking_number: string
  customer_name: string
  customer_mobile: string
  event_type: string
  event_date: string
  hall_name: string
  total_booking_amount: number
  total_paid_amount: number
  remaining_balance: number
}
