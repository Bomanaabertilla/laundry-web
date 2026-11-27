import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '../lib/supabase'
import type { Provider } from '../types'

interface AuthState {
  provider: Provider | null
  setProvider: (p: Provider | null) => void
  logout: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      provider: null,
      setProvider: (provider) => set({ provider }),
      logout: async () => {
        await supabase.auth.signOut()
        set({ provider: null })
      },
    }),
    { name: 'laundry-auth' }
  )
)
