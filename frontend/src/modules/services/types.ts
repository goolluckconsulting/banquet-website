export type ServiceCategory =
  | 'CATERING'
  | 'DJ'
  | 'DECORATION'
  | 'WATER'
  | 'OTHER'

export interface ServiceCatalogItem {
  id: string
  name: string
  category: ServiceCategory
  description: string | null
  default_price: number
  is_included_default: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface BookingServiceItem {
  id: string
  booking_id: string
  service_id: string | null
  service_name: string
  category: ServiceCategory
  billing_type: 'INCLUDED' | 'EXTRA'
  agreed_price: number
  quantity: number
  notes: string | null
  created_at: string
}
