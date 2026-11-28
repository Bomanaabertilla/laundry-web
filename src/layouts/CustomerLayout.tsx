import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../store/authStore'
import { useCustomerBookings } from '../hooks/useData'
import { supabase } from '../lib/supabase'
import { formatDate, statusColors, statusLabel } from '../lib/utils'
import type { BookingStatus } from '../types'

function getStatusUpdateMessage(status: BookingStatus, providerName?: string): string {
  const shop = providerName ? ` by ${providerName}` : ''
  switch (status) {
    case 'pending':
      return providerName ? `Booking placed with ${providerName}` : 'Booking placed — awaiting confirmation'
    case 'confirmed':
      return `Your booking was confirmed${shop}`
    case 'processing':
      return `Your laundry is now being processed${providerName ? ` at ${providerName}` : ''}`
    case 'ready':
      return `Your laundry is ready for pickup${providerName ? ` at ${providerName}` : ''}!`
    case 'completed':
      return `Your booking has been marked completed${shop}`
    case 'cancelled':
      return `Your booking was cancelled${shop}`
  }
}

const navItems = [
  {
    to: '/',
    label: 'Dashboard',
    end: true,
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
      </svg>
    ),
  },
  {
    to: '/bookings',
    label: 'My Bookings',
    end: false,
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
  },
  {
    to: '/payments',
    label: 'Payments',
    end: false,
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
  },
]

export default function CustomerLayout() {
  const { customer, logout } = useAuthStore()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { data: bookings } = useCustomerBookings(customer?.phone)

  const storageKey = `customer-seen-notifications-${customer?.id ?? 'default'}`
  const [seenKeys, setSeenKeys] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || '[]')
    } catch {
      return []
    }
  })
  const [open, setOpen] = useState(false)
  const [toast, setToast] = useState<{ key: string; title: string; subtitle: string; status: BookingStatus } | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const lastToastedKeyRef = useRef<string | null>(null)

  useEffect(() => {
    if (!customer?.phone) return
    const phone = customer.phone

    const channel = supabase
      .channel(`customer-bookings-${phone}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
          filter: `customer_phone=eq.${phone}`,
        },
        () => {
          qc.invalidateQueries({ queryKey: ['customer-bookings', phone] })
        }
      )
      .subscribe()

    const handleStorage = (e: StorageEvent) => {
      if (e.key === `customer-bookings-${phone}`) {
        qc.invalidateQueries({ queryKey: ['customer-bookings', phone] })
      }
    }
    window.addEventListener('storage', handleStorage)

    return () => {
      supabase.removeChannel(channel)
      window.removeEventListener('storage', handleStorage)
    }
  }, [customer?.phone, qc])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const notifications = (bookings ?? []).slice(0, 15)
  const notifKey = (b: { id: string; reference: string; status: string }) => `${b.id || b.reference}:${b.status}`
  const seenSet = new Set(seenKeys)
  const unreadItems = notifications.filter((b) => !seenSet.has(notifKey(b)))
  const unreadCount = unreadItems.length

  const latestUnread = unreadItems[0]
  const latestUnreadKey = latestUnread ? notifKey(latestUnread) : null
  useEffect(() => {
    if (!latestUnread || !latestUnreadKey) return
    if (lastToastedKeyRef.current === latestUnreadKey) return
    lastToastedKeyRef.current = latestUnreadKey
    setToast({
      key: latestUnreadKey,
      title: getStatusUpdateMessage(latestUnread.status, latestUnread.provider?.name),
      subtitle: `${latestUnread.service?.name ?? 'Laundry service'} · Ref ${latestUnread.reference}`,
      status: latestUnread.status,
    })
    const timer = setTimeout(() => setToast(null), 6000)
    return () => clearTimeout(timer)
  }, [latestUnread, latestUnreadKey])

  const markAllRead = () => {
    const allKeys = notifications.map(notifKey)
    setSeenKeys(allKeys)
    localStorage.setItem(storageKey, JSON.stringify(allKeys))
  }

  const handleNotificationClick = (key: string) => {
    if (!seenSet.has(key)) {
      const next = [...seenKeys, key]
      setSeenKeys(next)
      localStorage.setItem(storageKey, JSON.stringify(next))
    }
    setOpen(false)
    navigate('/bookings')
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Sidebar */}
      <aside className="w-60 bg-white border-r border-slate-200/80 flex flex-col fixed h-full z-30">
        <div className="p-5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-500 to-sky-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
              {customer?.name?.charAt(0)?.toUpperCase() || 'C'}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] tracking-wider uppercase text-teal-600 font-semibold">Customer</p>
              <p className="font-semibold text-sm text-slate-900 truncate">{customer?.name}</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                  isActive
                    ? 'bg-teal-50 text-teal-700 font-semibold shadow-2xs ring-1 ring-teal-200/60'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="ml-60 flex-1 min-h-screen flex flex-col">
        <header className="sticky top-0 z-20 bg-[#F8FAFC]/85 backdrop-blur-sm border-b border-slate-200/70 px-8 h-14 flex items-center justify-end">
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-label="Notifications"
              className="relative p-2 rounded-xl bg-white border border-slate-200/80 text-slate-600 hover:text-teal-700 hover:border-teal-300 shadow-2xs transition-all cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-teal-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-[#F8FAFC]">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {open && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-teal-50 text-teal-700 border border-teal-200/70">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="text-xs font-medium text-teal-600 hover:text-teal-700 cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center">
                      <p className="text-sm text-slate-500">No notifications yet</p>
                      <p className="text-xs text-slate-400 mt-0.5">Updates on your bookings will appear here.</p>
                    </div>
                  ) : (
                    notifications.map((b) => {
                      const key = notifKey(b)
                      const isUnread = !seenSet.has(key)
                      return (
                        <button
                          key={key}
                          onClick={() => handleNotificationClick(key)}
                          className={`w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                            isUnread ? 'bg-teal-50/40' : 'bg-white'
                          }`}
                        >
                          <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${isUnread ? 'bg-teal-600' : 'bg-slate-200'}`} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-slate-900 leading-snug">
                                {getStatusUpdateMessage(b.status, b.provider?.name)}
                              </p>
                              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md shrink-0 ${statusColors[b.status]}`}>
                                {statusLabel[b.status]}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 truncate mt-0.5">
                              {b.service?.name ?? `Ref ${b.reference}`} · {formatDate(b.booking_date)}
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {b.slot_start_time} – {b.slot_end_time} · {b.reference}
                            </p>
                          </div>
                        </button>
                      )
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-8">
          <div className="max-w-4xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-white border border-teal-200 rounded-2xl shadow-xl p-4 flex items-start gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-teal-600 mt-1.5 shrink-0" />
          <button
            onClick={() => {
              handleNotificationClick(toast.key)
              setToast(null)
            }}
            className="text-left flex-1 min-w-0 cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${statusColors[toast.status]}`}>
                {statusLabel[toast.status]}
              </span>
              <span className="text-[11px] text-slate-400">Booking update</span>
            </div>
            <p className="text-xs font-semibold text-slate-900 mt-1">{toast.title}</p>
            <p className="text-[11px] text-slate-500 truncate mt-0.5">{toast.subtitle}</p>
          </button>
          <button
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  )
}
