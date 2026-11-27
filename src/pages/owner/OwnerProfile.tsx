import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useUpdateProvider } from '../../hooks/useData'
import { Button, Input, Card } from '../../components/ui'

export default function OwnerProfile() {
  const provider = useAuthStore((s) => s.provider)!
  const setProvider = useAuthStore((s) => s.setProvider)
  const { mutateAsync: updateProvider, isPending } = useUpdateProvider()

  const [form, setForm] = useState({
    name: provider.name,
    phone: provider.phone,
    address: provider.address,
    description: provider.description ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState(false)

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!form.name.trim()) errs.name = 'Required'
    if (!form.phone.trim()) errs.phone = 'Required'
    if (!form.address.trim()) errs.address = 'Required'
    if (Object.keys(errs).length) { setErrors(errs); return }

    await updateProvider({
      id: provider.id,
      name: form.name.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      description: form.description.trim() || null,
      is_profile_complete: true,
    })
    setProvider({ ...provider, ...form, description: form.description.trim() || null })
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-bold text-[#1C1C1E] mb-5">Business Profile</h1>
      <Card className="p-5">
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <Input label="Business Name" value={form.name} onChange={set('name')} error={errors.name} />
          <Input label="Phone Number" type="tel" value={form.phone} onChange={set('phone')} error={errors.phone} />
          <Input label="Address" value={form.address} onChange={set('address')} error={errors.address} />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-[#1C1C1E]">Description (optional)</label>
            <textarea
              className="w-full border border-[#E5E7EB] rounded-lg bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4A6FA5] resize-none"
              rows={3}
              value={form.description}
              onChange={set('description')}
            />
          </div>
          {saved && <p className="text-sm text-green-600">Profile saved successfully.</p>}
          <Button size="lg" type="submit" loading={isPending}>Save Changes</Button>
        </form>
      </Card>
    </div>
  )
}
