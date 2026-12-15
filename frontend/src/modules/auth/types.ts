export type UserRole = 'SUPER_ADMIN' | 'STAFF'

export type Permission =
  | 'dashboard_view'
  | 'booking_view'
  | 'booking_create'
  | 'booking_update'
  | 'booking_delete'
  | 'calendar_view'
  | 'booking_history_view'
  | 'customer_manage'
  | 'payment_record'
  | 'payment_manage'
  | 'revenue_reports_view'
  | 'staff_manage'
  | 'services_settings_manage'

export interface AuthUser {
  id: string
  email: string
  full_name: string
  role: UserRole
  permissions: Permission[]
  is_active: boolean
  last_login_at: string | null
  created_at: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
  expires_in: number
  user: AuthUser
}

export interface CreateUserPayload {
  email: string
  full_name: string
  password: string
  role: UserRole
}

export interface LoginAuditLog {
  id: string
  user_id: string | null
  email: string
  success: boolean
  failure_reason: string | null
  ip_address: string | null
  user_agent: string | null
  created_at: string
}
