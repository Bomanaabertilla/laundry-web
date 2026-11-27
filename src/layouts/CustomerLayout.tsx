import { Link, Outlet } from 'react-router-dom'

export default function CustomerLayout() {
  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <header className="bg-white border-b border-[#E5E7EB] sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="font-semibold text-[#1C1C1E] text-base flex items-center gap-2">
            <span className="text-[#4A6FA5]">◎</span> Laundry Services
          </Link>
          <Link
            to="/owner/login"
            className="text-sm text-[#4A6FA5] font-medium hover:underline"
          >
            Owner Login
          </Link>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
