import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../store/authStore'
import { LAUNDRY_IMAGES } from '../../lib/images'
import { Button, Input, Card } from '../../components/ui'
import type { Customer } from '../../types'

function AuthVisualPanel() {
  return (
    <div className="hidden lg:block lg:w-1/2 relative overflow-hidden bg-teal-900">
      <img
        src={LAUNDRY_IMAGES.heroFacility.src}
        alt={LAUNDRY_IMAGES.heroFacility.alt}
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-teal-950/75 via-teal-900/20 to-transparent" />
      <div className="absolute bottom-10 left-10 right-10 text-white">
        <span className="inline-block px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-semibold mb-3">
          Fresh &amp; Reliable
        </span>
        <h2 className="text-2xl font-bold tracking-tight leading-snug">
          Effortless laundry care, right at your fingertips.
        </h2>
        <p className="text-teal-50/90 text-sm mt-2 max-w-md">
          Book trusted local laundry providers, receive live status updates, and pay securely online.
        </p>
      </div>
    </div>
  )
}

export function CustomerLogin() {
  const navigate = useNavigate()
  const setCustomer = useAuthStore((s) => s.setCustomer)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })
      if (authError) throw authError

      const { data: customer, error: customerError } = await supabase
        .from('customers')
        .select('*')
        .eq('id', data.user.id)
        .single()
      if (customerError) throw customerError

      setCustomer(customer as Customer)
      navigate('/')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-sm">
          <div className="text-center mb-6">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 flex items-center justify-center text-white mx-auto shadow-sm shadow-teal-600/20">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-900 mt-3 tracking-tight">Customer Login</h1>
            <p className="text-slate-500 text-sm mt-1">Sign in to browse and book services.</p>
          </div>
          <Card className="p-6">
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <Input label="Email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <Input label="Password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
              {error && <p className="text-sm text-red-500">{error}</p>}
              <Button size="lg" type="submit" loading={loading}>Sign In</Button>
            </form>
          </Card>
          <p className="text-center text-sm text-slate-500 mt-4">
            Don&apos;t have an account?{' '}
            <Link to="/customer/register" className="text-teal-600 font-semibold hover:underline">Register</Link>
          </p>
          <p className="text-center text-sm text-slate-500 mt-2">
            <Link to="/login" className="hover:underline">← Back</Link>
          </p>
        </div>
      </div>
      <AuthVisualPanel />
    </div>
  )
}

export function CustomerRegister() {
  const navigate = useNavigate()
  const setCustomer = useAuthStore((s) => s.setCustomer)
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }))

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Required'
    if (!form.phone.trim()) e.phone = 'Required'
    if (!form.email.trim()) e.email = 'Required'
    if (form.password.length < 6) e.password = 'Minimum 6 characters'
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match'
    return e
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      const { data, error: authError } = await supabase.auth.signUp({ email: form.email, password: form.password })
      if (authError) throw authError

      const { data: customer, error: customerError } = await supabase
        .from('customers')
        .insert({ id: data.user!.id, name: form.name.trim(), phone: form.phone.trim() })
        .select()
        .single()
      if (customerError) throw customerError

      setCustomer(customer as Customer)
      navigate('/')
    } catch (err: unknown) {
      setErrors({ submit: err instanceof Error ? err.message : 'Registration failed.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-sm">
          <div className="text-center mb-6">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 flex items-center justify-center text-white mx-auto shadow-sm shadow-teal-600/20">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-900 mt-3 tracking-tight">Create Account</h1>
            <p className="text-slate-500 text-sm mt-1">Sign up to book laundry services.</p>
          </div>
          <Card className="p-6">
            <form onSubmit={handleRegister} className="flex flex-col gap-3">
              <Input label="Full Name" placeholder="Your name" value={form.name} onChange={set('name')} error={errors.name} />
              <Input label="Phone Number" type="tel" placeholder="0244 000 000" value={form.phone} onChange={set('phone')} error={errors.phone} />
              <Input label="Email" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} error={errors.email} />
              <Input label="Password" type="password" placeholder="Min. 6 characters" value={form.password} onChange={set('password')} error={errors.password} />
              <Input label="Confirm Password" type="password" placeholder="Repeat password" value={form.confirmPassword} onChange={set('confirmPassword')} error={errors.confirmPassword} />
              {errors.submit && <p className="text-sm text-red-500">{errors.submit}</p>}
              <Button size="lg" type="submit" loading={loading} className="mt-1">Create Account</Button>
            </form>
          </Card>
          <p className="text-center text-sm text-slate-500 mt-4">
            Already have an account?{' '}
            <Link to="/customer/login" className="text-teal-600 font-semibold hover:underline">Sign in</Link>
          </p>
          <p className="text-center text-sm text-slate-500 mt-2">
            <Link to="/login" className="hover:underline">← Back</Link>
          </p>
        </div>
      </div>
      <AuthVisualPanel />
    </div>
  )
}
