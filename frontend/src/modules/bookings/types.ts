export type BookingStatus =
  | 'ENQUIRY'
  | 'TENTATIVE'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELLED'

export interface Hall {
  id: string
  name: string
  capacity: number
  location: string
  is_active: boolean
}

export interface Customer {
  id: string
  full_name: string
  mobile: string
  address: string
  created_at: string
}

export interface Booking {
  id: string
  booking_number: string
  customer_id: string
  customer_name: string
  customer_mobile: string
  customer_address: string
  event_type: string
  event_date: string
  start_time: string
  end_time: string
  hall_id: string
  hall_name: string
  guest_count: number
  special_instructions: string | null
  total_amount: number
  advance_amount: number
  remaining_amount: number
  included_services: string[]
  extra_services: string[]
  status: BookingStatus
  tentative_expires_at: string | null
  cancellation_reason: string | null
  cancelled_at: string | null
  created_by: string
  updated_by: string
  created_at: string
  updated_at: string
}

export interface CreateBookingPayload {
  customer_id?: string
  customer_name: string
  customer_mobile: string
  customer_address: string
  event_type: string
  event_date: string
  start_time: string
  end_time: string
  hall_id: string
  guest_count: number
  special_instructions?: string
  total_amount: number
  advance_amount: number
  included_services: string[]
  extra_services: string[]
  status?: Exclude<BookingStatus, 'CANCELLED'>
  tentative_expiry_hours?: number
  advance_payment_method?: 'CASH' | 'PERSONAL_UPI' | 'BANK_TRANSFER'
  advance_transaction_reference?: string
}

export interface UpdateBookingPayload {
  customer_name: string
  customer_mobile: string
  customer_address: string
  event_type: string
  event_date: string
  start_time: string
  end_time: string
  hall_id: string
  guest_count: number
  special_instructions?: string
  total_amount: number
  advance_amount: number
  included_services: string[]
  extra_services: string[]
  status: Exclude<BookingStatus, 'CANCELLED'>
  tentative_expiry_hours?: number
}

export interface BookingActivityLog {
  id: string
  booking_id: string
  actor_id: string
  actor_name: string
  actor_role: 'SUPER_ADMIN' | 'STAFF'
  action: string
  previous_status: BookingStatus | null
  new_status: BookingStatus | null
  details: Record<string, unknown>
  created_at: string
}

export interface BookingFilters {
  search?: string
  status?: BookingStatus | ''
  hall_id?: string
  date_from?: string
  date_to?: string
}
