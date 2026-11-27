import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import CustomerLayout from './layouts/CustomerLayout'
import OwnerLayout from './layouts/OwnerLayout'
import CustomerHome from './pages/customer/CustomerHome'
import ProviderDetail from './pages/customer/ProviderDetail'
import { BookingForm, BookingConfirmation } from './pages/customer/BookingPages'
import { OwnerLogin, OwnerRegister } from './pages/owner/OwnerAuth'
import OwnerDashboard from './pages/owner/OwnerDashboard'
import OwnerProfile from './pages/owner/OwnerProfile'
import CategoriesPage from './pages/owner/CategoriesPage'
import ServicesPage from './pages/owner/ServicesPage'
import AvailabilityPage from './pages/owner/AvailabilityPage'
import BookingsPage from './pages/owner/BookingsPage'
import SalesPage from './pages/owner/SalesPage'
import ExpensesPage from './pages/owner/ExpensesPage'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isLoggedIn = useAuthStore((s) => s.provider !== null)
  return isLoggedIn ? <>{children}</> : <Navigate to="/owner/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Customer routes */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<CustomerHome />} />
          <Route path="/provider/:id" element={<ProviderDetail />} />
          <Route path="/book" element={<BookingForm />} />
          <Route path="/booking-confirmation" element={<BookingConfirmation />} />
        </Route>

        {/* Auth routes (no layout) */}
        <Route path="/owner/login" element={<OwnerLogin />} />
        <Route path="/owner/register" element={<OwnerRegister />} />

        {/* Protected owner routes */}
        <Route element={<ProtectedRoute><OwnerLayout /></ProtectedRoute>}>
          <Route path="/owner/dashboard" element={<OwnerDashboard />} />
          <Route path="/owner/profile" element={<OwnerProfile />} />
          <Route path="/owner/categories" element={<CategoriesPage />} />
          <Route path="/owner/services" element={<ServicesPage />} />
          <Route path="/owner/availability" element={<AvailabilityPage />} />
          <Route path="/owner/bookings" element={<BookingsPage />} />
          <Route path="/owner/sales" element={<SalesPage />} />
          <Route path="/owner/expenses" element={<ExpensesPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
