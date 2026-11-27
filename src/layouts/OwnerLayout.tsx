import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

const navItems = [
  { to: '/owner/dashboard',    label: 'Dashboard',         icon: '⊞' },
  { to: '/owner/profile',      label: 'Business Profile',  icon: '🏪' },
  { to: '/owner/categories',   label: 'Categories',        icon: '🏷' },
  { to: '/owner/services',     label: 'Services',          icon: '👕' },
  { to: '/owner/availability', label: 'Availability',      icon: '📅' },
  { to: '/owner/bookings',     label: 'Bookings',          icon: '📋' },
  { to: '/owner/sales',        label: 'Sales',             icon: '💰' },
  { to: '/owner/expenses',     label: 'Expenses',          icon: '🧾' },
]

export default function OwnerLayout() {
  const { provider, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex">
      {/* Sidebar */}
      <aside className="w-56 bg-white border-r border-[#E5E7EB] flex flex-col fixed h-full z-30">
        <div className="p-4 border-b border-[#E5E7EB]">
          <p className="text-xs text-[#6B7280] font-medium">LAUNDRY OWNER</p>
          <p className="font-semibold text-sm text-[#1C1C1E] truncate mt-0.5">{provider?.name}</p>
        </div>
        <nav className="flex-1 p-3 flex flex-col gap-0.5 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-[#4A6FA5]/10 text-[#4A6FA5] font-medium'
                    : 'text-[#6B7280] hover:bg-[#F8F9FA] hover:text-[#1C1C1E]'
                }`
              }
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-[#E5E7EB]">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#6B7280] hover:bg-red-50 hover:text-red-500 transition-colors"
          >
            <span>↩</span> Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="ml-56 flex-1 p-6 min-h-screen">
        <div className="max-w-4xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
