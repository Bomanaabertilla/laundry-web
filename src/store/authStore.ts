import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '../lib/supabase'
import type { Provider, Customer } from '../types'

interface AuthState {
  provider: Provider | null
  customer: Customer | null
  setProvider: (p: Provider | null) => void
  setCustomer: (c: Customer | null) => void
  logout: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      provider: null,
      customer: null,
      setProvider: (provider) => set({ provider }),
      setCustomer: (customer) => set({ customer }),
      logout: async () => {
        await supabase.auth.signOut()
        set({ provider: null, customer: null })
      },
    }),
    { name: 'laundry-auth' }
  )
)
