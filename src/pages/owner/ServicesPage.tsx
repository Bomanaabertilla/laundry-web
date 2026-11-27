import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useServices, useCategories, useAddService, useUpdateService } from '../../hooks/useData'
import { formatAmount } from '../../lib/utils'
import { Button, Input, Select, Modal, EmptyState, Spinner, Card, Badge } from '../../components/ui'
import type { Service } from '../../types'

export default function ServicesPage() {
  const provider = useAuthStore((s) => s.provider)!
  const { data: services, isLoading } = useServices(provider.id)
  const { data: categories } = useCategories(provider.id)
  const { mutateAsync: addService, isPending: adding } = useAddService()
  const { mutateAsync: updateService, isPending: updating } = useUpdateService()

  const [modal, setModal] = useState<{ open: boolean; svc?: Service }>({ open: false })
  const [form, setForm] = useState({ name: '', price: '', category_id: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const openAdd = () => { setForm({ name: '', price: '', category_id: '' }); setErrors({}); setModal({ open: true }) }
  const openEdit = (svc: Service) => {
    setForm({ name: svc.name, price: String(svc.price), category_id: svc.category_id ?? '' })
    setErrors({})
    setModal({ open: true, svc })
  }
  const closeModal = () => setModal({ open: false })

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Required'
    const p = parseFloat(form.price)
    if (!form.price || isNaN(p) || p <= 0) e.price = 'Enter a valid price'
    return e
  }

  const handleSave = async () => {
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    const payload = {
      provider_id: provider.id,
      name: form.name.trim(),
      price: parseFloat(form.price),
      category_id: form.category_id || null,
      is_active: modal.svc?.is_active ?? true,
    }
    if (modal.svc) {
      await updateService({ id: modal.svc.id, ...payload })
    } else {
      await addService(payload)
    }
    closeModal()
  }

  const handleToggle = async (svc: Service) => {
    await updateService({ id: svc.id, provider_id: provider.id, is_active: !svc.is_active })
  }

  const catOptions = [
    { value: '', label: 'None' },
    ...(categories?.filter((c) => c.is_active).map((c) => ({ value: c.id, label: c.name })) ?? []),
  ]

  if (isLoading) return <Spinner />

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-[#1C1C1E]">Services & Pricing</h1>
        <Button size="sm" onClick={openAdd}>+ Add Service</Button>
      </div>

      {!services?.length ? (
        <EmptyState
          icon={<span className="text-4xl">👕</span>}
          message="No services yet. Add your first service."
          action="Add Service"
          onAction={openAdd}
        />
      ) : (
        <div className="flex flex-col gap-2">
          {services.map((svc) => {
            const cat = categories?.find((c) => c.id === svc.category_id)
            return (
              <Card key={svc.id} className="px-4 py-3 flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0 ${svc.is_active ? 'bg-[#4A6FA5]/10' : 'bg-[#F3F4F6]'}`}>
                  👕
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${svc.is_active ? 'text-[#1C1C1E]' : 'text-[#9CA3AF]'}`}>{svc.name}</p>
                  <p className="text-xs text-[#6B7280]">{cat?.name ?? 'No category'}</p>
                </div>
                <Badge label={formatAmount(svc.price)} className="bg-[#4A6FA5]/10 text-[#4A6FA5] shrink-0" />
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(svc)} className="p-1.5 text-[#6B7280] hover:text-[#1C1C1E] transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </button>
                  <button onClick={() => handleToggle(svc)} className={`p-1.5 transition-colors ${svc.is_active ? 'text-green-500 hover:text-[#6B7280]' : 'text-[#9CA3AF] hover:text-green-500'}`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={svc.is_active ? 'M5 13l4 4L19 7' : 'M6 18L18 6M6 6l12 12'} /></svg>
                  </button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Modal open={modal.open} onClose={closeModal} title={modal.svc ? 'Edit Service' : 'Add Service'}>
        <div className="flex flex-col gap-4">
          <Input label="Service Name" placeholder="e.g. Wash & Iron" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} error={errors.name} />
          <Input label="Price" prefix="₵" type="number" step="0.01" min="0" placeholder="0.00" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} error={errors.price} />
          <Select label="Category (optional)" options={catOptions} value={form.category_id} onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))} />
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={closeModal}>Cancel</Button>
            <Button onClick={handleSave} loading={adding || updating}>{modal.svc ? 'Save' : 'Add'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
