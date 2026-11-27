import { Link } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { useBookings, useSales, useExpenses } from '../../hooks/useData'
import { formatAmount } from '../../lib/utils'
import { Card } from '../../components/ui'

export default function OwnerDashboard() {
  const provider = useAuthStore((s) => s.provider)!
  const { data: bookings } = useBookings(provider.id)
  const { data: sales } = useSales(provider.id)
  const { data: expenses } = useExpenses(provider.id)

  const activeBookings = bookings?.filter(
    (b) => b.status !== 'completed' && b.status !== 'cancelled'
  ).length ?? 0

  const today = new Date().toISOString().split('T')[0]
  const todaySales = sales
    ?.filter((s) => s.created_at.startsWith(today))
    .reduce((sum, s) => sum + (s.items?.reduce((a, i) => a + i.unit_price * i.quantity, 0) ?? 0), 0) ?? 0

  const now = new Date()
  const monthExpenses = expenses
    ?.filter((e) => {
      const d = new Date(e.date)
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
    })
    .reduce((sum, e) => sum + e.amount, 0) ?? 0

  const navItems = [
    { to: '/owner/profile',      icon: '🏪', label: 'Business Profile',  sub: 'Edit your business info' },
    { to: '/owner/categories',   icon: '🏷', label: 'Categories',        sub: 'Manage item categories' },
    { to: '/owner/services',     icon: '👕', label: 'Services & Pricing', sub: 'Configure what you offer' },
    { to: '/owner/availability', icon: '📅', label: 'Availability',       sub: 'Publish weekly schedule' },
    { to: '/owner/bookings',     icon: '📋', label: 'Bookings',           sub: `${activeBookings} active` },
    { to: '/owner/sales',        icon: '💰', label: 'Sales',              sub: `${sales?.length ?? 0} total` },
    { to: '/owner/expenses',     icon: '🧾', label: 'Expenses',           sub: `${expenses?.length ?? 0} recorded` },
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1C1C1E]">Dashboard</h1>
        <p className="text-[#6B7280] text-sm mt-0.5">Welcome back, {provider.name}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Active Bookings', value: String(activeBookings), icon: '📋', color: 'text-[#4A6FA5]' },
          { label: "Today's Sales",   value: formatAmount(todaySales), icon: '💰', color: 'text-green-600' },
          { label: 'Month Expenses',  value: formatAmount(monthExpenses), icon: '🧾', color: 'text-amber-600' },
        ].map((stat) => (
          <Card key={stat.label} className="p-3">
            <span className="text-xl">{stat.icon}</span>
            <p className={`text-base font-bold mt-2 ${stat.color} truncate`}>{stat.value}</p>
            <p className="text-xs text-[#6B7280] mt-0.5">{stat.label}</p>
          </Card>
        ))}
      </div>

      {/* Nav grid */}
      <div className="grid gap-2 sm:grid-cols-2">
        {navItems.map((item) => (
          <Link key={item.to} to={item.to}>
            <Card className="p-4 hover:border-[#4A6FA5] transition-colors cursor-pointer flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#4A6FA5]/10 flex items-center justify-center text-lg shrink-0">
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#1C1C1E]">{item.label}</p>
                <p className="text-xs text-[#6B7280] truncate">{item.sub}</p>
              </div>
              <svg className="w-4 h-4 text-[#9CA3AF] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
