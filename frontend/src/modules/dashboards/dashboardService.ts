import { apiClient } from '@/services/apiClient'
import type { AdminDashboardData, StaffDashboardData } from './types'

export const dashboardService = {
  getAdminDashboard: (filters?: {
    date_from?: string
    date_to?: string
    hall_id?: string
  }) => {
    const params = new URLSearchParams()
    if (filters?.date_from) params.set('date_from', filters.date_from)
    if (filters?.date_to) params.set('date_to', filters.date_to)
    if (filters?.hall_id) params.set('hall_id', filters.hall_id)
    const qs = params.toString()
    return apiClient.get<AdminDashboardData>(
      `/admin/dashboard${qs ? `?${qs}` : ''}`,
    )
  },

  getStaffDashboard: (params?: {
    hall_id?: string
    page?: number
    page_size?: number
  }) => {
    const qs = new URLSearchParams()
    if (params?.hall_id) qs.set('hall_id', params.hall_id)
    if (params?.page) qs.set('page', String(params.page))
    if (params?.page_size) qs.set('page_size', String(params.page_size))
    const str = qs.toString()
    return apiClient.get<StaffDashboardData>(
      `/staff/dashboard${str ? `?${str}` : ''}`,
    )
  },
}
