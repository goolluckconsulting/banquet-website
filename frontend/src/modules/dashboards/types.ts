import type { BookingStatus } from '@/modules/bookings/types'

export interface AdminKpis {
  total_booking_value: number
  total_collections: number
  pending_payments: number
  total_bookings: number
  upcoming_events: number
  cancelled_bookings: number
}

export interface LabelAmountPoint {
  label: string
  amount: number
}

export interface LabelCountPoint {
  label: string
  count: number
}

export interface OccupancyPoint {
  hall_name: string
  bookings_count: number
  occupied_hours: number
}

export interface AdminDashboardData {
  kpis: AdminKpis
  daily_collections: LabelAmountPoint[]
  monthly_revenue: LabelAmountPoint[]
  yearly_revenue: LabelAmountPoint[]
  payment_method_distribution: LabelAmountPoint[]
  booking_trends: LabelCountPoint[]
  occupancy_stats: OccupancyPoint[]
  expense_summary: LabelAmountPoint[]
}

export interface StaffEventItem {
  id: string
  booking_number: string
  customer_name: string
  customer_mobile: string
  event_type: string
  event_date: string
  start_time: string
  end_time: string
  hall_name: string
  guest_count: number
  status: BookingStatus
}

export interface StaffDashboardData {
  summary: {
    todays_count: number
    upcoming_total: number
    total_customers: number
  }
  todays_events: StaffEventItem[]
  upcoming_events: StaffEventItem[]
  page: number
  page_size: number
  total_pages: number
}
