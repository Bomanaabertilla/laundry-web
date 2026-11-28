import { Link } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { useProviders, useCustomerBookings } from '../../hooks/useData'
import { formatDate, statusColors, statusLabel } from '../../lib/utils'
import { Badge, Card, EmptyState, Spinner } from '../../components/ui'

export default function CustomerHome() {
  const customer = useAuthStore((s) => s.customer)
  const { data: providers, isLoading } = useProviders()
  const { data: bookings } = useCustomerBookings(customer?.phone)

  const activeCount = bookings?.filter((b) => b.status !== 'completed' && b.status !== 'cancelled').length ?? 0
  const completedCount = bookings?.filter((b) => b.status === 'completed').length ?? 0
  const recentBookings = (bookings ?? []).slice(0, 3)

  if (isLoading) return <Spinner />

  const stats = [
    {
      label: 'Active Bookings',
      value: String(activeCount),
      valueColor: 'text-sky-700',
      iconBg: 'bg-sky-50 text-sky-600 border-sky-100',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      ),
    },
    {
      label: 'Completed Bookings',
      value: String(completedCount),
      valueColor: 'text-emerald-700',
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5 13l4 4L19 7" />
        </svg>
      ),
    },
    {
      label: 'Available Laundries',
      value: String(providers?.length ?? 0),
      valueColor: 'text-teal-700',
      iconBg: 'bg-teal-50 text-teal-600 border-teal-100',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 9l1.5-5h15L21 9M3 9h18M4 9v10a1 1 0 001 1h14a1 1 0 001-1V9M9 20v-6h6v6" />
        </svg>
      ),
    },
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Welcome back, {customer?.name}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-7">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-4 flex items-center gap-3.5">
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${stat.iconBg}`}>
              {stat.icon}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500">{stat.label}</p>
              <p className={`text-xl font-bold mt-0.5 tabular-nums truncate ${stat.valueColor}`}>{stat.value}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Recent bookings */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Recent Bookings</p>
        <Link to="/bookings" className="text-xs font-semibold text-teal-700 hover:text-teal-800 hover:underline">
          View all →
        </Link>
      </div>
      {recentBookings.length === 0 ? (
        <Card className="p-5 mb-7 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-800">No bookings yet</p>
            <p className="text-xs text-slate-500 mt-0.5">Select a laundry provider below to schedule your first order.</p>
          </div>
        </Card>
      ) : (
        <div className="grid gap-2.5 mb-7">
          {recentBookings.map((b) => (
            <Link key={b.id || b.reference} to="/bookings" className="group">
              <Card className="p-4 hover:border-teal-300 hover:shadow-sm transition-all flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-teal-700">{b.reference}</span>
                    {b.provider?.name && <span className="text-xs text-slate-400">· {b.provider.name}</span>}
                  </div>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5 truncate">
                    {b.service?.name ?? 'Laundry Service'} · <span className="font-normal text-slate-500">{formatDate(b.booking_date)}</span>
                  </p>
                </div>
                <Badge label={statusLabel[b.status]} className={statusColors[b.status]} />
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Providers */}
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Available Laundry Providers</p>
      {!providers?.length ? (
        <EmptyState
          icon={<svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7h18M3 12h18M3 17h18" /></svg>}
          message="No laundry providers available yet."
        />
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2">
          {providers.map((p) => (
            <Link key={p.id} to={`/provider/${p.id}`} className="group">
              <Card className="p-4 hover:border-teal-300 hover:shadow-sm transition-all cursor-pointer">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 border border-teal-100 flex items-center justify-center shrink-0 font-bold text-sm group-hover:bg-teal-600 group-hover:text-white group-hover:border-teal-600 transition-colors">
                    {p.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 text-sm">{p.name}</p>
                    <p className="text-slate-500 text-xs mt-0.5 truncate flex items-center gap-1">
                      <svg className="w-3.5 h-3.5 text-teal-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {p.address}
                    </p>
                    {p.description && (
                      <p className="text-slate-500 text-xs mt-1.5 line-clamp-2">{p.description}</p>
                    )}
                  </div>
                  <svg className="w-4 h-4 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
