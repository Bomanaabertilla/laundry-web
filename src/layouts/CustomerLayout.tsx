import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function CustomerLayout() {
  const { customer, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <header className="bg-white/90 backdrop-blur-sm border-b border-slate-200/80 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 h-15 flex items-center justify-between">
          <Link to="/" className="font-semibold text-slate-900 text-base flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-500 to-sky-600 flex items-center justify-center text-white shadow-2xs">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </span>
            <span className="tracking-tight">Laundry Services</span>
          </Link>
          <div className="flex items-center gap-3">
            {customer && (
              <span className="text-xs font-medium text-slate-500 hidden sm:inline">
                Hi, <span className="text-slate-800 font-semibold">{customer.name}</span>
              </span>
            )}
            <button
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-medium hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
