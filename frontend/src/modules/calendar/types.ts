import type { BookingStatus } from '@/modules/bookings/types'

export interface CalendarEvent {
  id: string
  booking_number: string
  customer_name: string
  customer_mobile: string
  event_type: string
  event_date: string
  start_time: string
  end_time: string
  hall_id: string
  hall_name: string
  guest_count: number
  status: BookingStatus
  tentative_expires_at: string | null
}

export interface OccupiedSlot {
  booking_id: string
  booking_number: string
  start_time: string
  end_time: string
  status: BookingStatus
  event_type: string
  customer_name: string
  tentative_expires_at: string | null
}

export interface TimeSlotWindow {
  start_time: string
  end_time: string
}

export interface HallAvailability {
  hall_id: string
  event_date: string
  occupied_slots: OccupiedSlot[]
  available_slots: TimeSlotWindow[]
}
