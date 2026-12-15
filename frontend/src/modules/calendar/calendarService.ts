import { apiClient } from '@/services/apiClient'
import type { CalendarEvent, HallAvailability } from './types'

export const calendarService = {
  getEvents: (params: {
    date_from: string
    date_to: string
    hall_id?: string
    include_cancelled?: boolean
  }) => {
    const qs = new URLSearchParams({
      date_from: params.date_from,
      date_to: params.date_to,
      include_cancelled: String(params.include_cancelled ?? true),
    })
    if (params.hall_id) qs.set('hall_id', params.hall_id)
    return apiClient.get<CalendarEvent[]>(`/calendar/events?${qs.toString()}`)
  },

  getAvailability: (hallId: string, eventDate: string) => {
    const qs = new URLSearchParams({
      hall_id: hallId,
      event_date: eventDate,
    })
    return apiClient.get<HallAvailability>(`/calendar/availability?${qs.toString()}`)
  },
}
