export interface HealthResponse {
  status: string
  service: string
  version: string
  database: 'connected' | 'disconnected' | string
  timestamp: string
}
