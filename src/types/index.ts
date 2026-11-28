// ── Auth ──────────────────────────────────────────────────────────────────────

export interface Customer {
  id: string
  name: string
  phone: string
  created_at: string
}

export interface Provider {
  id: string
  name: string
  phone: string
  address: string
  description: string | null
  is_profile_complete: boolean
  created_at: string
}

// ── Category ──────────────────────────────────────────────────────────────────

export interface Category {
  id: string
  provider_id: string
  name: string
  is_active: boolean
  created_at: string
}

// ── Service ───────────────────────────────────────────────────────────────────

export interface Service {
  id: string
  provider_id: string
  category_id: string | null
  category_ids?: string[] | null
  name: string
  price: number
  is_active: boolean
  created_at: string
}

// ── Availability ──────────────────────────────────────────────────────────────

export interface AvailabilityDay {
  id: string
  provider_id: string
  date: string // ISO date string YYYY-MM-DD
  is_published: boolean
  created_at: string
  slots?: TimeSlot[]
}

export interface TimeSlot {
  id: string
  availability_day_id: string
  start_time: string // HH:MM
  end_time: string   // HH:MM
  capacity: number
  booked_count: number
  created_at: string
}

// ── Booking ───────────────────────────────────────────────────────────────────

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'ready'
  | 'completed'
  | 'cancelled'

export interface Booking {
  id: string
  reference: string
  provider_id: string
  service_id: string
  availability_day_id: string
  slot_id: string
  booking_date: string
  slot_start_time: string
  slot_end_time: string
  customer_name: string
  customer_phone: string
  notes: string | null
  status: BookingStatus
  payment_status?: 'unpaid' | 'paid'
  payment_reference?: string | null
  created_at: string
  // joined
  service?: Service
}

// ── Sale ──────────────────────────────────────────────────────────────────────

export type SaleStatus = 'received' | 'processing' | 'ready' | 'completed' | 'cancelled'
export type PaymentStatus = 'pending' | 'partial' | 'completed'

export interface SaleItem {
  id: string
  sale_id: string
  service_id: string
  service_name: string
  unit_price: number
  quantity: number
}

export interface Sale {
  id: string
  reference: string
  provider_id: string
  customer_name: string
  customer_phone: string
  status: SaleStatus
  payment_status: PaymentStatus
  booking_id: string | null
  notes: string | null
  created_at: string
  items?: SaleItem[]
}

// ── Expense ───────────────────────────────────────────────────────────────────

export interface Expense {
  id: string
  provider_id: string
  description: string
  amount: number
  category: string
  date: string
  payment_method: string
  notes: string | null
  created_at: string
}

// ── Form types ────────────────────────────────────────────────────────────────

export interface BookingFormData {
  customer_name: string
  customer_phone: string
  notes?: string
}
