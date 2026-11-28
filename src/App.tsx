import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import CustomerLayout from './layouts/CustomerLayout'
import OwnerLayout from './layouts/OwnerLayout'
import CustomerHome from './pages/customer/CustomerHome'
import CustomerBookingsPage from './pages/customer/CustomerBookingsPage'
import CustomerPaymentsPage from './pages/customer/CustomerPaymentsPage'
import ProviderDetail from './pages/customer/ProviderDetail'
import { BookingForm, BookingConfirmation } from './pages/customer/BookingPages'
import { CustomerLogin, CustomerRegister } from './pages/customer/CustomerAuth'
import { OwnerLogin, OwnerRegister } from './pages/owner/OwnerAuth'
import OwnerDashboard from './pages/owner/OwnerDashboard'
import OwnerProfile from './pages/owner/OwnerProfile'
import CategoriesPage from './pages/owner/CategoriesPage'
import ServicesPage from './pages/owner/ServicesPage'
import AvailabilityPage from './pages/owner/AvailabilityPage'
import BookingsPage from './pages/owner/BookingsPage'
import SalesPage from './pages/owner/SalesPage'
import ExpensesPage from './pages/owner/ExpensesPage'
import LoginLanding from './pages/LoginLanding'

function CustomerProtectedRoute({ children }: { children: React.ReactNode }) {
  const isLoggedIn = useAuthStore((s) => s.customer !== null)
  return isLoggedIn ? <>{children}</> : <Navigate to="/login" replace />
}

function OwnerProtectedRoute({ children }: { children: React.ReactNode }) {
  const isLoggedIn = useAuthStore((s) => s.provider !== null)
  return isLoggedIn ? <>{children}</> : <Navigate to="/owner/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Customer routes — protected */}
        <Route element={<CustomerProtectedRoute><CustomerLayout /></CustomerProtectedRoute>}>
          <Route path="/" element={<CustomerHome />} />
          <Route path="/bookings" element={<CustomerBookingsPage />} />
          <Route path="/payments" element={<CustomerPaymentsPage />} />
          <Route path="/provider/:id" element={<ProviderDetail />} />
          <Route path="/book" element={<BookingForm />} />
          <Route path="/booking-confirmation" element={<BookingConfirmation />} />
        </Route>

        {/* Auth routes (no layout) */}
        <Route path="/login" element={<LoginLanding />} />
        <Route path="/customer/login" element={<CustomerLogin />} />
        <Route path="/customer/register" element={<CustomerRegister />} />
        <Route path="/owner/login" element={<OwnerLogin />} />
        <Route path="/owner/register" element={<OwnerRegister />} />

        {/* Protected owner routes */}
        <Route element={<OwnerProtectedRoute><OwnerLayout /></OwnerProtectedRoute>}>
          <Route path="/owner/dashboard" element={<OwnerDashboard />} />
          <Route path="/owner/profile" element={<OwnerProfile />} />
          <Route path="/owner/categories" element={<CategoriesPage />} />
          <Route path="/owner/services" element={<ServicesPage />} />
          <Route path="/owner/availability" element={<AvailabilityPage />} />
          <Route path="/owner/bookings" element={<BookingsPage />} />
          <Route path="/owner/sales" element={<SalesPage />} />
          <Route path="/owner/expenses" element={<ExpensesPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
