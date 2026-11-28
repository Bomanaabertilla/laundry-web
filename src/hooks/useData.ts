import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { generateReference } from '../lib/utils'
import type {
  Provider, Category, Service, AvailabilityDay,
  TimeSlot, Booking, BookingStatus, Sale, SaleItem,
  SaleStatus, PaymentStatus, Expense,
} from '../types'

// ── Providers ─────────────────────────────────────────────────────────────────

export function useProviders() {
  return useQuery({
    queryKey: ['providers'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('providers')
        .select('*')
        .eq('is_profile_complete', true)
        .order('name')
      if (error) throw error
      return data as Provider[]
    },
  })
}

export function useProvider(id: string) {
  return useQuery({
    queryKey: ['provider', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('providers')
        .select('*')
        .eq('id', id)
        .single()
      if (error) throw error
      return data as Provider
    },
    enabled: !!id,
  })
}

export function useUpdateProvider() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: Partial<Provider> & { id: string }) => {
      const { id, ...rest } = values
      const { error } = await supabase.from('providers').update(rest).eq('id', id)
      if (error) throw error
    },
    onSuccess: (_, v) => {
      qc.invalidateQueries({ queryKey: ['provider', v.id] })
      qc.invalidateQueries({ queryKey: ['providers'] })
    },
  })
}

// ── Categories ────────────────────────────────────────────────────────────────

export function useCategories(providerId: string) {
  return useQuery({
    queryKey: ['categories', providerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('provider_id', providerId)
        .order('name')
      if (error) throw error
      return data as Category[]
    },
    enabled: !!providerId,
  })
}

export function useAddCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ provider_id, name }: { provider_id: string; name: string }) => {
      const { error } = await supabase.from('categories').insert({ provider_id, name })
      if (error) throw error
    },
    onSuccess: (_, v) => qc.invalidateQueries({ queryKey: ['categories', v.provider_id] }),
  })
}

export function useUpdateCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, provider_id, name, is_active }: Partial<Category> & { id: string; provider_id: string }) => {
      const { error } = await supabase.from('categories').update({ name, is_active }).eq('id', id)
      if (error) throw error
      return provider_id
    },
    onSuccess: (provider_id) => qc.invalidateQueries({ queryKey: ['categories', provider_id] }),
  })
}

export function useDeleteCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, provider_id }: { id: string; provider_id: string }) => {
      const { error } = await supabase.from('categories').delete().eq('id', id)
      if (error) throw error
      return provider_id
    },
    onSuccess: (provider_id) => qc.invalidateQueries({ queryKey: ['categories', provider_id] }),
  })
}

// ── Services ──────────────────────────────────────────────────────────────────

export function useServices(providerId: string) {
  return useQuery({
    queryKey: ['services', providerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('provider_id', providerId)
        .order('name')
      if (error) throw error
      return data as Service[]
    },
    enabled: !!providerId,
  })
}

export function usePublicServices(providerId: string) {
  return useQuery({
    queryKey: ['services-public', providerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('provider_id', providerId)
        .eq('is_active', true)
        .order('name')
      if (error) throw error
      return data as Service[]
    },
    enabled: !!providerId,
  })
}

export function useAddService() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: Omit<Service, 'id' | 'created_at'>) => {
      const { error } = await supabase.from('services').insert(values)
      if (error) {
        if (error.message?.includes('category_ids')) {
          const { category_ids: _, ...fallback } = values
          const { error: retryErr } = await supabase.from('services').insert(fallback)
          if (retryErr) throw retryErr
          return { missingCategoryIdsColumn: true }
        }
        throw error
      }
      return { missingCategoryIdsColumn: false }
    },
    onSuccess: (_, v) => qc.invalidateQueries({ queryKey: ['services', v.provider_id] }),
  })
}

export function useUpdateService() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, provider_id, ...rest }: Partial<Service> & { id: string; provider_id: string }) => {
      const { error } = await supabase.from('services').update(rest).eq('id', id)
      if (error) {
        if (error.message?.includes('category_ids')) {
          const { category_ids: _, ...fallback } = rest
          const { error: retryErr } = await supabase.from('services').update(fallback).eq('id', id)
          if (retryErr) throw retryErr
          return { provider_id, missingCategoryIdsColumn: true }
        }
        throw error
      }
      return { provider_id, missingCategoryIdsColumn: false }
    },
    onSuccess: (res) => qc.invalidateQueries({ queryKey: ['services', res.provider_id] }),
  })
}

// ── Availability ──────────────────────────────────────────────────────────────

export function useAvailability(providerId: string) {
  return useQuery({
    queryKey: ['availability', providerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('availability_days')
        .select('*, slots:time_slots(*)')
        .eq('provider_id', providerId)
        .order('date')
      if (error) throw error
      return data as AvailabilityDay[]
    },
    enabled: !!providerId,
  })
}

export function usePublicAvailability(providerId: string) {
  return useQuery({
    queryKey: ['availability-public', providerId],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0]
      const { data, error } = await supabase
        .from('availability_days')
        .select('*, slots:time_slots(*)')
        .eq('provider_id', providerId)
        .eq('is_published', true)
        .gte('date', today)
        .order('date')
      if (error) throw error
      return data as AvailabilityDay[]
    },
    enabled: !!providerId,
  })
}

export function useAddAvailabilityDay() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ provider_id, date }: { provider_id: string; date: string }) => {
      const { error } = await supabase.from('availability_days').insert({ provider_id, date })
      if (error) throw error
    },
    onSuccess: (_, v) => qc.invalidateQueries({ queryKey: ['availability', v.provider_id] }),
  })
}

export function useUpdateAvailabilityDay() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, provider_id, is_published }: { id: string; provider_id: string; is_published: boolean }) => {
      const { error } = await supabase.from('availability_days').update({ is_published }).eq('id', id)
      if (error) throw error
      return provider_id
    },
    onSuccess: (provider_id) => qc.invalidateQueries({ queryKey: ['availability', provider_id] }),
  })
}

export function useDeleteAvailabilityDay() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, provider_id }: { id: string; provider_id: string }) => {
      const { error } = await supabase.from('availability_days').delete().eq('id', id)
      if (error) throw error
      return provider_id
    },
    onSuccess: (provider_id) => qc.invalidateQueries({ queryKey: ['availability', provider_id] }),
  })
}

export function useAddSlot() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ provider_id, ...slot }: Omit<TimeSlot, 'id' | 'created_at' | 'booked_count'> & { provider_id: string }) => {
      const { error } = await supabase.from('time_slots').insert({
        availability_day_id: slot.availability_day_id,
        start_time: slot.start_time,
        end_time: slot.end_time,
        capacity: slot.capacity,
      })
      if (error) throw error
      return provider_id
    },
    onSuccess: (provider_id) => qc.invalidateQueries({ queryKey: ['availability', provider_id] }),
  })
}

export function useUpdateSlot() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, provider_id, start_time, end_time, capacity }: Partial<TimeSlot> & { id: string; provider_id: string }) => {
      const { error } = await supabase.from('time_slots').update({ start_time, end_time, capacity }).eq('id', id)
      if (error) throw error
      return provider_id
    },
    onSuccess: (provider_id) => qc.invalidateQueries({ queryKey: ['availability', provider_id] }),
  })
}

export function useDeleteSlot() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, provider_id }: { id: string; provider_id: string }) => {
      const { error } = await supabase.from('time_slots').delete().eq('id', id)
      if (error) throw error
      return provider_id
    },
    onSuccess: (provider_id) => qc.invalidateQueries({ queryKey: ['availability', provider_id] }),
  })
}

// ── Bookings ──────────────────────────────────────────────────────────────────

export function useBookings(providerId: string) {
  return useQuery({
    queryKey: ['bookings', providerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bookings')
        .select('*, service:services(name, price)')
        .eq('provider_id', providerId)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data as Booking[]
    },
    enabled: !!providerId,
  })
}

export type CustomerBookingNotification = Booking & {
  provider?: { name: string }
}

export function useCustomerBookings(customerPhone?: string) {
  return useQuery({
    queryKey: ['customer-bookings', customerPhone],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bookings')
        .select('*, service:services(name, price), provider:providers(name)')
        .eq('customer_phone', customerPhone!)
        .order('created_at', { ascending: false })
      const remote = !error && data ? (data as CustomerBookingNotification[]) : []
      let local: CustomerBookingNotification[] = []
      try {
        local = JSON.parse(localStorage.getItem(`customer-bookings-${customerPhone}`) || '[]')
      } catch {
        local = []
      }
      const seenRefs = new Set(remote.map((b) => b.reference))
      return [...remote, ...local.filter((b) => !seenRefs.has(b.reference))]
    },
    enabled: !!customerPhone,
    refetchInterval: 30000,
  })
}

export function useCreateBooking() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: Omit<Booking, 'id' | 'reference' | 'created_at' | 'status' | 'service'>) => {
      const reference = generateReference('LND')
      const { error } = await supabase
        .from('bookings')
        .insert({ ...values, reference })
      if (error) {
        if (error.message?.includes('payment_status') || error.message?.includes('payment_reference')) {
          const { payment_status: _ps, payment_reference: _pr, ...fallback } = values
          const { error: retryErr } = await supabase.from('bookings').insert({ ...fallback, reference })
          if (retryErr) throw new Error(retryErr.message)
        } else {
          throw new Error(error.message)
        }
      }
      const { error: rpcError } = await supabase.rpc('increment_booked_count', { slot_id: values.slot_id })
      if (rpcError) throw new Error(rpcError.message)
      const created: Booking = {
        id: reference,
        ...values,
        reference,
        status: 'pending',
        payment_status: values.payment_status ?? 'unpaid',
        payment_reference: values.payment_reference ?? null,
        created_at: new Date().toISOString(),
      }
      try {
        const key = `customer-bookings-${values.customer_phone}`
        const existing = JSON.parse(localStorage.getItem(key) || '[]') as Booking[]
        localStorage.setItem(key, JSON.stringify([created, ...existing].slice(0, 20)))
      } catch {
        // ignore storage errors
      }
      return created
    },
    onSuccess: (_, values) => {
      qc.invalidateQueries({ queryKey: ['customer-bookings', values.customer_phone] })
    },
  })
}

export function useMarkBookingPaid() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      reference,
      customer_phone,
      payment_reference,
    }: {
      id: string
      reference: string
      customer_phone: string
      payment_reference: string
    }) => {
      const { error } = await supabase
        .from('bookings')
        .update({ payment_status: 'paid', payment_reference })
        .eq('reference', reference)
      if (error && !error.message?.includes('payment_status') && !error.message?.includes('payment_reference')) {
        // Ignore RLS/column errors for local fallback, log only unexpected failures
        console.warn('Could not persist payment status to Supabase:', error.message)
      }
      try {
        const key = `customer-bookings-${customer_phone}`
        const existing = JSON.parse(localStorage.getItem(key) || '[]') as Booking[]
        const updated = existing.map((b) =>
          b.id === id || b.reference === reference
            ? { ...b, payment_status: 'paid' as const, payment_reference }
            : b
        )
        localStorage.setItem(key, JSON.stringify(updated))
      } catch {
        // ignore storage errors
      }
      return customer_phone
    },
    onSuccess: (customer_phone) => {
      qc.invalidateQueries({ queryKey: ['customer-bookings', customer_phone] })
    },
  })
}

export function useUpdateBookingStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      provider_id,
      status,
      customer_phone,
      reference,
    }: {
      id: string
      provider_id: string
      status: BookingStatus
      customer_phone?: string
      reference?: string
    }) => {
      const { error } = await supabase.from('bookings').update({ status }).eq('id', id)
      if (error) throw error
      if (customer_phone) {
        try {
          const key = `customer-bookings-${customer_phone}`
          const existing = JSON.parse(localStorage.getItem(key) || '[]') as Booking[]
          const updated = existing.map((b) =>
            b.id === id || (reference && b.reference === reference) ? { ...b, id, status } : b
          )
          localStorage.setItem(key, JSON.stringify(updated))
        } catch {
          // ignore storage errors
        }
      }
      return { provider_id, customer_phone }
    },
    onSuccess: ({ provider_id, customer_phone }) => {
      qc.invalidateQueries({ queryKey: ['bookings', provider_id] })
      if (customer_phone) {
        qc.invalidateQueries({ queryKey: ['customer-bookings', customer_phone] })
      }
    },
  })
}

// ── Sales ─────────────────────────────────────────────────────────────────────

export function useSales(providerId: string) {
  return useQuery({
    queryKey: ['sales', providerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sales')
        .select('*, items:sale_items(*)')
        .eq('provider_id', providerId)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data as Sale[]
    },
    enabled: !!providerId,
  })
}

export function useAddSale() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      provider_id, customer_name, customer_phone, items, booking_id, notes,
    }: {
      provider_id: string
      customer_name: string
      customer_phone: string
      items: Omit<SaleItem, 'id' | 'sale_id'>[]
      booking_id?: string
      notes?: string
    }) => {
      const reference = generateReference('SL')
      const { data: sale, error: saleError } = await supabase
        .from('sales')
        .insert({ provider_id, customer_name, customer_phone, reference, booking_id, notes })
        .select()
        .single()
      if (saleError) throw saleError
      const { error: itemsError } = await supabase
        .from('sale_items')
        .insert(items.map((i) => ({ ...i, sale_id: sale.id })))
      if (itemsError) throw itemsError
      return sale
    },
    onSuccess: (sale) => qc.invalidateQueries({ queryKey: ['sales', sale.provider_id] }),
  })
}

export function useUpdateSaleStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, provider_id, status, payment_status }: {
      id: string; provider_id: string; status?: SaleStatus; payment_status?: PaymentStatus
    }) => {
      const { error } = await supabase.from('sales').update({ status, payment_status }).eq('id', id)
      if (error) throw error
      return provider_id
    },
    onSuccess: (provider_id) => qc.invalidateQueries({ queryKey: ['sales', provider_id] }),
  })
}

// ── Expenses ──────────────────────────────────────────────────────────────────

export function useExpenses(providerId: string) {
  return useQuery({
    queryKey: ['expenses', providerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('expenses')
        .select('*')
        .eq('provider_id', providerId)
        .order('date', { ascending: false })
      if (error) throw error
      return data as Expense[]
    },
    enabled: !!providerId,
  })
}

export function useAddExpense() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: Omit<Expense, 'id' | 'created_at'>) => {
      const { error } = await supabase.from('expenses').insert(values)
      if (error) throw error
    },
    onSuccess: (_, v) => qc.invalidateQueries({ queryKey: ['expenses', v.provider_id] }),
  })
}

export function useUpdateExpense() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, provider_id, ...rest }: Partial<Expense> & { id: string; provider_id: string }) => {
      const { error } = await supabase.from('expenses').update(rest).eq('id', id)
      if (error) throw error
      return provider_id
    },
    onSuccess: (provider_id) => qc.invalidateQueries({ queryKey: ['expenses', provider_id] }),
  })
}

export function useDeleteExpense() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, provider_id }: { id: string; provider_id: string }) => {
      const { error } = await supabase.from('expenses').delete().eq('id', id)
      if (error) throw error
      return provider_id
    },
    onSuccess: (provider_id) => qc.invalidateQueries({ queryKey: ['expenses', provider_id] }),
  })
}
