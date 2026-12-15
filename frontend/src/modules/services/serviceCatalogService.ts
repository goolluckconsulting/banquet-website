import { apiClient } from '@/services/apiClient'
import type {
  BookingServiceItem,
  ServiceCatalogItem,
  ServiceCategory,
} from './types'

export const serviceCatalogService = {
  listServices: (activeOnly = false) =>
    apiClient.get<ServiceCatalogItem[]>(
      `/services${activeOnly ? '?active_only=true' : ''}`,
    ),

  createService: (payload: {
    name: string
    category: ServiceCategory
    description?: string
    default_price: number
    is_included_default: boolean
  }) => apiClient.post<ServiceCatalogItem>('/services', payload),

  updateService: (
    id: string,
    payload: {
      name: string
      category: ServiceCategory
      description?: string
      default_price: number
      is_included_default: boolean
      is_active: boolean
    },
  ) => apiClient.put<ServiceCatalogItem>(`/services/${id}`, payload),

  updateStatus: (id: string, is_active: boolean) =>
    apiClient.patch<ServiceCatalogItem>(`/services/${id}/status`, { is_active }),

  listBookingServices: (bookingId: string) =>
    apiClient.get<BookingServiceItem[]>(`/services/booking/${bookingId}`),

  attachToBooking: (
    bookingId: string,
    payload: {
      service_id: string
      billing_type: 'INCLUDED' | 'EXTRA'
      agreed_price?: number
      quantity?: number
      notes?: string
    },
  ) =>
    apiClient.post<BookingServiceItem>(
      `/services/booking/${bookingId}`,
      payload,
    ),
}
