import { apiClient } from '@/services/apiClient'
import type {
  BookingPaymentSummary,
  PaymentReceipt,
  PaymentRecord,
  RecordPaymentPayload,
  ScheduleTemplateItem,
} from './types'

export const paymentService = {
  getScheduleConfig: () =>
    apiClient.get<ScheduleTemplateItem[]>('/payments/schedule-config'),

  updateScheduleConfig: (
    items: Array<{
      label: string
      percentage: number
      days_before_event: number
      is_at_booking: boolean
    }>,
  ) =>
    apiClient.put<ScheduleTemplateItem[]>('/payments/schedule-config', {
      items,
    }),

  getBookingPayments: (bookingId: string) =>
    apiClient.get<BookingPaymentSummary>(`/payments/booking/${bookingId}`),

  recordPayment: (payload: RecordPaymentPayload) =>
    apiClient.post<PaymentRecord>('/payments', payload),

  getReceipt: (paymentId: string) =>
    apiClient.get<PaymentReceipt>(`/payments/${paymentId}/receipt`),
}
