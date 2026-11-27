import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../store/authStore'
import { Button, Input, Card } from '../../components/ui'
import type { Provider } from '../../types'

// ── Login ─────────────────────────────────────────────────────────────────────

export function OwnerLogin() {
  const navigate = useNavigate()
  const setProvider = useAuthStore((s) => s.setProvider)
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

      const { data: provider, error: providerError } = await supabase
        .from('providers')
        .select('*')
        .eq('id', data.user.id)
        .single()
      if (providerError) throw providerError

      setProvider(provider as Provider)
      navigate('/owner/dashboard')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <span className="text-3xl">◎</span>
          <h1 className="text-xl font-bold text-[#1C1C1E] mt-2">Owner Login</h1>
          <p className="text-[#6B7280] text-sm mt-1">Sign in to manage your laundry business.</p>
        </div>
        <Card className="p-6">
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button size="lg" type="submit" loading={loading}>Sign In</Button>
          </form>
        </Card>
        <p className="text-center text-sm text-[#6B7280] mt-4">
          Don't have an account?{' '}
          <Link to="/owner/register" className="text-[#4A6FA5] font-medium hover:underline">Register</Link>
        </p>
        <p className="text-center text-sm text-[#6B7280] mt-2">
          <Link to="/" className="hover:underline">← Back to customer view</Link>
        </p>
      </div>
    </div>
  )
}

// ── Register ──────────────────────────────────────────────────────────────────

export function OwnerRegister() {
  const navigate = useNavigate()
  const setProvider = useAuthStore((s) => s.setProvider)
  const [form, setForm] = useState({
    name: '', phone: '', address: '', description: '', email: '', password: '', confirmPassword: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }))

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Required'
    if (!form.phone.trim()) e.phone = 'Required'
    if (!form.address.trim()) e.address = 'Required'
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
      const { data, error: authError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
      })
      if (authError) throw authError

      const { data: provider, error: providerError } = await supabase
        .from('providers')
        .insert({
          id: data.user!.id,
          name: form.name.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          description: form.description.trim() || null,
          is_profile_complete: true,
        })
        .select()
        .single()
      if (providerError) throw providerError

      setProvider(provider as Provider)
      navigate('/owner/dashboard')
    } catch (err: unknown) {
      setErrors({ submit: err instanceof Error ? err.message : 'Registration failed.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <span className="text-3xl">◎</span>
          <h1 className="text-xl font-bold text-[#1C1C1E] mt-2">Register Business</h1>
          <p className="text-[#6B7280] text-sm mt-1">Create your laundry business profile.</p>
        </div>
        <Card className="p-6">
          <form onSubmit={handleRegister} className="flex flex-col gap-3">
            <Input label="Business Name" placeholder="e.g. Bright Wash Laundry" value={form.name} onChange={set('name')} error={errors.name} />
            <Input label="Phone Number" type="tel" placeholder="0244 000 000" value={form.phone} onChange={set('phone')} error={errors.phone} />
            <Input label="Address" placeholder="Location / area" value={form.address} onChange={set('address')} error={errors.address} />
            <Input label="Description (optional)" placeholder="Brief description of your services" value={form.description} onChange={set('description')} />
            <div className="border-t border-[#E5E7EB] pt-3 mt-1">
              <p className="text-xs font-semibold text-[#6B7280] tracking-wider uppercase mb-3">Account Credentials</p>
              <div className="flex flex-col gap-3">
                <Input label="Email" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} error={errors.email} />
                <Input label="Password" type="password" placeholder="Min. 6 characters" value={form.password} onChange={set('password')} error={errors.password} />
                <Input label="Confirm Password" type="password" placeholder="Repeat password" value={form.confirmPassword} onChange={set('confirmPassword')} error={errors.confirmPassword} />
              </div>
            </div>
            {errors.submit && <p className="text-sm text-red-500">{errors.submit}</p>}
            <Button size="lg" type="submit" loading={loading} className="mt-1">Create Account</Button>
          </form>
        </Card>
        <p className="text-center text-sm text-[#6B7280] mt-4">
          Already have an account?{' '}
          <Link to="/owner/login" className="text-[#4A6FA5] font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
