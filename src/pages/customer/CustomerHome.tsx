import { Link } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { useProviders, useCustomerBookings } from '../../hooks/useData'
import { LAUNDRY_IMAGES, getProviderCover } from '../../lib/images'
import { formatAmount, formatDate, statusColors, statusLabel } from '../../lib/utils'
import { Badge, Card, EmptyState, Spinner } from '../../components/ui'

export default function CustomerHome() {
  const customer = useAuthStore((s) => s.customer)
  const { data: providers, isLoading } = useProviders()
  const { data: bookings } = useCustomerBookings(customer?.phone)

  const activeCount = bookings?.filter((b) => b.status !== 'completed' && b.status !== 'cancelled').length ?? 0
  const completedCount = bookings?.filter((b) => b.status === 'completed').length ?? 0
  const paidBookings = bookings?.filter((b) => b.payment_status === 'paid') ?? []
  const unpaidBookings = bookings?.filter((b) => b.payment_status !== 'paid' && b.status !== 'cancelled') ?? []
  const totalPaid = paidBookings.reduce((sum, b) => sum + (b.service?.price ?? 0), 0)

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
      label: 'Payments Made',
      value: formatAmount(totalPaid),
      valueColor: 'text-teal-700',
      sub: unpaidBookings.length > 0 ? `${unpaidBookings.length} unpaid` : 'All paid',
      iconBg: 'bg-teal-50 text-teal-600 border-teal-100',
      link: '/payments',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: 'Available Laundries',
      value: String(providers?.length ?? 0),
      valueColor: 'text-slate-700',
      iconBg: 'bg-slate-100 text-slate-600 border-slate-200',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 9l1.5-5h15L21 9M3 9h18M4 9v10a1 1 0 001 1h14a1 1 0 001-1V9M9 20v-6h6v6" />
        </svg>
      ),
    },
  ]

  const quickAccess = [
    {
      to: '/bookings',
      label: 'My Bookings',
      sub: `${activeCount} active · ${completedCount} completed`,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      ),
    },
    {
      to: '/payments',
      label: 'Payments & Receipts',
      sub: unpaidBookings.length > 0 ? `${unpaidBookings.length} pending payment` : 'Pay via Paystack',
      badge: unpaidBookings.length > 0 ? `${unpaidBookings.length} to pay` : undefined,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      ),
    },
  ]

  return (
    <div>
      {/* Welcome Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden mb-6 shadow-sm border border-slate-200/70">
        <img
          src={LAUNDRY_IMAGES.heroFacility.src}
          alt={LAUNDRY_IMAGES.heroFacility.alt}
          className="w-full h-40 sm:h-44 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-teal-950/85 via-teal-900/65 to-teal-900/20" />
        <div className="absolute inset-0 p-5 sm:p-6 flex flex-col justify-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-200">Customer Dashboard</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-0.5">
            Welcome back, {customer?.name}
          </h1>
          <p className="text-teal-50/90 text-xs sm:text-sm mt-1 max-w-md">
            Schedule fresh laundry pickups, track your active orders, and manage payments effortlessly.
          </p>
          <a
            href="#providers"
            className="mt-3 inline-flex items-center gap-1.5 w-fit px-3.5 py-1.5 rounded-xl bg-white text-teal-800 text-xs font-semibold hover:bg-teal-50 transition-colors shadow-xs"
          >
            Book Laundry
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </a>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-7">
        {stats.map((stat) => {
          const content = (
            <Card key={stat.label} className="p-4 flex items-center gap-3.5 hover:border-teal-200 transition-all">
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${stat.iconBg}`}>
                {stat.icon}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                <p className={`text-xl font-bold mt-0.5 tabular-nums truncate ${stat.valueColor}`}>{stat.value}</p>
                {stat.sub && <p className="text-[11px] text-slate-400 mt-0.5">{stat.sub}</p>}
              </div>
            </Card>
          )

          return stat.link ? (
            <Link key={stat.label} to={stat.link}>
              {content}
            </Link>
          ) : (
            <div key={stat.label}>{content}</div>
          )
        })}
      </div>

      {/* Quick Access */}
      <div className="mb-7">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Quick Access</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {quickAccess.map((item) => (
            <Link key={item.label} to={item.to} className="group">
              <Card className="p-4 flex items-center justify-between gap-3 hover:border-teal-300 hover:shadow-2xs transition-all">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 border border-teal-100 flex items-center justify-center shrink-0 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900 group-hover:text-teal-700 transition-colors">
                        {item.label}
                      </p>
                      {item.badge && (
                        <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{item.sub}</p>
                  </div>
                </div>
                <svg className="w-4 h-4 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Card>
            </Link>
          ))}
        </div>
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
          <Link to="/payments">
            <span className="text-xs font-semibold text-teal-700 hover:underline">View Payments & Invoices →</span>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-2.5 mb-7">
          {recentBookings.map((b) => {
            const isPaid = b.payment_status === 'paid'
            return (
              <Link key={b.id || b.reference} to="/bookings" className="group">
                <Card className="p-4 hover:border-teal-300 hover:shadow-sm transition-all flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-teal-700">{b.reference}</span>
                      {b.provider?.name && <span className="text-xs text-slate-400">· {b.provider.name}</span>}
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                          isPaid
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {isPaid ? 'Paid' : 'Unpaid'}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5 truncate">
                      {b.service?.name ?? 'Laundry Service'} · <span className="font-normal text-slate-500">{formatDate(b.booking_date)}</span>
                    </p>
                  </div>
                  <Badge label={statusLabel[b.status]} className={statusColors[b.status]} />
                </Card>
              </Link>
            )
          })}
        </div>
      )}

      {/* Providers */}
      <p id="providers" className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Available Laundry Providers</p>
      {!providers?.length ? (
        <EmptyState
          icon={<svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7h18M3 12h18M3 17h18" /></svg>}
          message="No laundry providers available yet."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {providers.map((p) => {
            const cover = getProviderCover(p.id)
            return (
              <Link key={p.id} to={`/provider/${p.id}`} className="group">
                <Card className="overflow-hidden hover:border-teal-300 hover:shadow-md transition-all cursor-pointer h-full flex flex-col">
                  <div className="relative aspect-[16/9] bg-slate-100 overflow-hidden">
                    <img
                      src={cover.src}
                      alt={`${p.name} — ${cover.alt}`}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-transparent" />
                    <div className="absolute bottom-2.5 left-3 w-9 h-9 rounded-xl bg-white/95 text-teal-700 border border-white flex items-center justify-center font-bold text-sm shadow-xs group-hover:bg-teal-600 group-hover:text-white group-hover:border-teal-600 transition-colors">
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <div className="p-4 flex items-start justify-between gap-2 flex-1">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 text-sm group-hover:text-teal-700 transition-colors">{p.name}</p>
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
            )
          })}
        </div>
      )}
    </div>
  )
}
