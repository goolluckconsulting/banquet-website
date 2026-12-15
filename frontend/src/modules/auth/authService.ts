import { apiClient } from '@/services/apiClient'
import type {
  AuthResponse,
  AuthUser,
  CreateUserPayload,
  LoginAuditLog,
  LoginRequest,
} from './types'

export const authService = {
  login: (payload: LoginRequest) =>
    apiClient.post<AuthResponse>('/auth/login', payload),

  refresh: () => apiClient.post<AuthResponse>('/auth/refresh'),

  logout: () => apiClient.post<{ message: string }>('/auth/logout'),

  me: () => apiClient.get<AuthUser>('/auth/me'),

  listUsers: () => apiClient.get<AuthUser[]>('/admin/users'),

  createUser: (payload: CreateUserPayload) =>
    apiClient.post<AuthUser>('/admin/users', payload),

  updateUserStatus: (userId: string, is_active: boolean) =>
    apiClient.patch<AuthUser>(`/admin/users/${userId}/status`, { is_active }),

  listAuditLogs: () => apiClient.get<LoginAuditLog[]>('/admin/audit-logs'),
}
