import { Link } from 'react-router-dom'

export default function LoginLanding() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="text-3xl">◎</span>
          <h1 className="text-xl font-bold text-[#1C1C1E] mt-2">Welcome to Laundry Services</h1>
          <p className="text-[#6B7280] text-sm mt-1">How would you like to continue?</p>
        </div>

        <div className="flex flex-col gap-3">
          <Link
            to="/customer/login"
            className="flex items-center gap-4 bg-white border border-[#E5E7EB] rounded-xl p-4 hover:border-[#4A6FA5] transition-colors"
          >
            <div className="w-10 h-10 rounded-lg bg-[#4A6FA5]/10 flex items-center justify-center text-xl shrink-0">
              👕
            </div>
            <div>
              <p className="font-semibold text-sm text-[#1C1C1E]">I'm a Customer</p>
              <p className="text-xs text-[#6B7280] mt-0.5">Browse providers and book laundry services</p>
            </div>
            <svg className="w-4 h-4 text-[#9CA3AF] ml-auto shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>

          <Link
            to="/owner/login"
            className="flex items-center gap-4 bg-white border border-[#E5E7EB] rounded-xl p-4 hover:border-[#4A6FA5] transition-colors"
          >
            <div className="w-10 h-10 rounded-lg bg-[#4A6FA5]/10 flex items-center justify-center text-xl shrink-0">
              🏪
            </div>
            <div>
              <p className="font-semibold text-sm text-[#1C1C1E]">I'm an Owner</p>
              <p className="text-xs text-[#6B7280] mt-0.5">Manage your laundry business</p>
            </div>
            <svg className="w-4 h-4 text-[#9CA3AF] ml-auto shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        <p className="text-center text-sm text-[#6B7280] mt-6">
          New owner?{' '}
          <Link to="/owner/register" className="text-[#4A6FA5] font-medium hover:underline">Register your business</Link>
        </p>
      </div>
    </div>
  )
}
