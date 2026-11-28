import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useServices, useCategories, useAddService, useUpdateService } from '../../hooks/useData'
import { formatAmount } from '../../lib/utils'
import { Button, Input, Modal, EmptyState, Spinner, Card, Badge } from '../../components/ui'
import type { Service } from '../../types'

function getServiceCategoryIds(svc: Service): string[] {
  if (svc.category_ids && svc.category_ids.length > 0) return svc.category_ids
  if (svc.category_id) return [svc.category_id]
  return []
}

export default function ServicesPage() {
  const provider = useAuthStore((s) => s.provider)!
  const { data: services, isLoading } = useServices(provider.id)
  const { data: categories } = useCategories(provider.id)
  const { mutateAsync: addService, isPending: adding } = useAddService()
  const { mutateAsync: updateService, isPending: updating } = useUpdateService()

  const [modal, setModal] = useState<{ open: boolean; svc?: Service }>({ open: false })
  const [form, setForm] = useState<{ name: string; price: string; category_ids: string[] }>({
    name: '',
    price: '',
    category_ids: [],
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [schemaNotice, setSchemaNotice] = useState(false)

  const activeCategories = categories?.filter((c) => c.is_active) ?? []

  const openAdd = () => {
    setForm({ name: '', price: '', category_ids: [] })
    setErrors({})
    setModal({ open: true })
  }
  const openEdit = (svc: Service) => {
    setForm({
      name: svc.name,
      price: String(svc.price),
      category_ids: getServiceCategoryIds(svc),
    })
    setErrors({})
    setModal({ open: true, svc })
  }
  const closeModal = () => setModal({ open: false })

  const toggleCategory = (catId: string) => {
    setForm((f) => {
      const exists = f.category_ids.includes(catId)
      const next = exists ? f.category_ids.filter((id) => id !== catId) : [...f.category_ids, catId]
      // If all active categories are selected, normalize to "All" (empty array)
      if (activeCategories.length > 0 && next.length === activeCategories.length) {
        return { ...f, category_ids: [] }
      }
      return { ...f, category_ids: next }
    })
  }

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
      category_id: form.category_ids[0] ?? null,
      category_ids: form.category_ids,
      is_active: modal.svc?.is_active ?? true,
    }
    if (modal.svc) {
      const res = await updateService({ id: modal.svc.id, ...payload })
      if (res.missingCategoryIdsColumn && form.category_ids.length > 1) setSchemaNotice(true)
    } else {
      const res = await addService(payload)
      if (res.missingCategoryIdsColumn && form.category_ids.length > 1) setSchemaNotice(true)
    }
    closeModal()
  }

  const handleToggle = async (svc: Service) => {
    await updateService({ id: svc.id, provider_id: provider.id, is_active: !svc.is_active })
  }

  if (isLoading) return <Spinner />

  const isAllSelected = form.category_ids.length === 0

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Services & Pricing</h1>
          <p className="text-sm text-slate-500 mt-1">Manage your laundry services, pricing, and categories.</p>
        </div>
        <Button size="sm" onClick={openAdd}>+ Add Service</Button>
      </div>

      {schemaNotice && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold">Database update needed for multiple categories</p>
            <p className="mt-1">
              Run this in your Supabase SQL Editor to save more than one category per service:
            </p>
            <code className="mt-1.5 block rounded-lg bg-white/80 px-2.5 py-1.5 font-mono text-[11px] text-amber-900 border border-amber-200/70">
              alter table services add column if not exists category_ids uuid[] default &apos;&#123;&#125;&apos;;
            </code>
          </div>
          <button onClick={() => setSchemaNotice(false)} className="text-amber-600 hover:text-amber-900 cursor-pointer shrink-0">✕</button>
        </div>
      )}

      {!services?.length ? (
        <EmptyState
          icon={<span className="text-4xl">👕</span>}
          message="No services yet. Add your first service."
          action="Add Service"
          onAction={openAdd}
        />
      ) : (
        <div className="flex flex-col gap-2.5">
          {services.map((svc) => {
            const catIds = getServiceCategoryIds(svc)
            const catNames = catIds
              .map((id) => categories?.find((c) => c.id === id)?.name)
              .filter((n): n is string => Boolean(n))
            return (
              <Card key={svc.id} className="px-4 py-3.5 flex items-center gap-3.5">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm shrink-0 ${svc.is_active ? 'bg-teal-50 text-teal-700 border border-teal-100' : 'bg-slate-100 text-slate-400'}`}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold ${svc.is_active ? 'text-slate-900' : 'text-slate-400'}`}>{svc.name}</p>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {catNames.length > 0 ? (
                      catNames.map((name) => (
                        <span key={name} className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-sky-50 text-sky-700 border border-sky-200/60">
                          {name}
                        </span>
                      ))
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600">
                        All categories
                      </span>
                    )}
                  </div>
                </div>
                <Badge label={formatAmount(svc.price)} className="bg-teal-50 text-teal-700 border border-teal-200/70 shrink-0" />
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(svc)} title="Edit service" className="p-1.5 rounded-lg text-slate-400 hover:text-teal-700 hover:bg-teal-50 transition-colors cursor-pointer">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </button>
                  <button onClick={() => handleToggle(svc)} title={svc.is_active ? 'Deactivate' : 'Activate'} className={`p-1.5 rounded-lg transition-colors cursor-pointer ${svc.is_active ? 'text-emerald-600 hover:bg-emerald-50' : 'text-slate-400 hover:text-emerald-600 hover:bg-slate-100'}`}>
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
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-slate-900">Categories</label>
              <span className="text-xs text-slate-400">
                {isAllSelected ? 'All selected' : `${form.category_ids.length} selected`}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50/60">
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, category_ids: [] }))}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  isAllSelected
                    ? 'bg-teal-600 text-white border-teal-600 shadow-2xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-teal-400 hover:text-teal-700'
                }`}
              >
                All
              </button>
              {activeCategories.map((cat) => {
                const selected = form.category_ids.includes(cat.id)
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      selected
                        ? 'bg-teal-600 text-white border-teal-600 shadow-2xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-teal-400 hover:text-teal-700'
                    }`}
                  >
                    {cat.name}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="flex gap-2 justify-end pt-1">
            <Button variant="secondary" onClick={closeModal}>Cancel</Button>
            <Button onClick={handleSave} loading={adding || updating}>{modal.svc ? 'Save' : 'Add'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
