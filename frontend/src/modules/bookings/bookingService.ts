import { apiClient } from '@/services/apiClient'
import type {
  Booking,
  BookingActivityLog,
  BookingFilters,
  CreateBookingPayload,
  Customer,
  Hall,
  UpdateBookingPayload,
} from './types'

export const bookingService = {
  listHalls: () => apiClient.get<Hall[]>('/halls'),

  listCustomers: () => apiClient.get<Customer[]>('/customers'),

  listBookings: (filters: BookingFilters = {}) => {
    const params = new URLSearchParams()
    if (filters.search?.trim()) params.set('search', filters.search.trim())
    if (filters.status) params.set('status', filters.status)
    if (filters.hall_id) params.set('hall_id', filters.hall_id)
    if (filters.date_from) params.set('date_from', filters.date_from)
    if (filters.date_to) params.set('date_to', filters.date_to)
    const qs = params.toString()
    return apiClient.get<Booking[]>(`/bookings${qs ? `?${qs}` : ''}`)
  },

  getBooking: (id: string) => apiClient.get<Booking>(`/bookings/${id}`),

  createBooking: (payload: CreateBookingPayload) =>
    apiClient.post<Booking>('/bookings', payload),

  updateBooking: (id: string, payload: UpdateBookingPayload) =>
    apiClient.put<Booking>(`/bookings/${id}`, payload),

  cancelBooking: (id: string, reason?: string) =>
    apiClient.post<Booking>(`/bookings/${id}/cancel`, { reason }),

  getHistory: (id: string) =>
    apiClient.get<BookingActivityLog[]>(`/bookings/${id}/history`),
}
