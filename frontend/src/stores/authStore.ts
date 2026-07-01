'use client'
import { create } from 'zustand'
import { api } from '@/lib/api'
import type { User } from '@/types'

type AuthState = {
  access: string | null
  refresh: string | null
  user: User | null
  loading: boolean
  setTokens: (access: string, refresh: string) => void
  logout: () => void
  fetchMe: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  access: typeof window !== 'undefined' ? localStorage.getItem('access_token') : null,
  refresh: typeof window !== 'undefined' ? localStorage.getItem('refresh_token') : null,
  user: null,
  loading: false,
  setTokens: (access, refresh) => {
    localStorage.setItem('access_token', access)
    localStorage.setItem('refresh_token', refresh)
    set({ access, refresh })
    get().fetchMe()
  },
  logout: () => {
    const refresh = get().refresh
    if (refresh) {
      api.post('/auth/logout/', { refresh }).catch(()=>{})
    }
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    set({ access: null, refresh: null, user: null })
  },
  fetchMe: async () => {
    if (!get().access) return
    set({ loading: true })
    try {
      const res = await api.get('/users/me/')
      set({ user: res.data, loading: false })
    } catch {
      set({ user: null, loading: false })
    }
  }
}))

if (typeof window !== 'undefined') {
  const token = localStorage.getItem('access_token')
  if (token) {
    setTimeout(() => useAuthStore.getState().fetchMe(), 0)
  }
}
