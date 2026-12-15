import { apiClient } from '@/services/apiClient'
import type { HealthResponse } from './types'

export const healthService = {
  getHealth: () => apiClient.get<HealthResponse>('/health'),
}
