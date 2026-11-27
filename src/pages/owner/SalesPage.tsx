import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useSales, useAddSale, useUpdateSaleStatus, useServices } from '../../hooks/useData'
import { formatAmount, formatShortDate, statusColors, statusLabel } from '../../lib/utils'
import { Button, Input, Textarea, Modal, EmptyState, Spinner, Card, Badge, InfoRow, SectionHeader } from '../../components/ui'
import type { Sale, SaleStatus, PaymentStatus } from '../../types'

const SALE_STATUSES: SaleStatus[] = ['received', 'processing', 'ready', 'completed', 'cancelled']
const PAY_STATUSES: PaymentStatus[] = ['pending', 'partial', 'completed']

export default function SalesPage() {
  const provider = useAuthStore((s) => s.provider)!
  const { data: sales, isLoading } = useSales(provider.id)
  const { data: services } = useServices(provider.id)
  const { mutateAsync: addSale, isPending: adding } = useAddSale()
  const { mutateAsync: updateStatus } = useUpdateSaleStatus()

  const [filter, setFilter] = useState<SaleStatus | 'all'>('all')
  const [selected, setSelected] = useState<Sale | null>(null)
  const [addModal, setAddModal] = useState(false)
  const [form, setForm] = useState({ customer_name: '', customer_phone: '', notes: '' })
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  const filtered = sales?.filter((s) => filter === 'all' || s.status === filter) ?? []
  const activeServices = services?.filter((s) => s.is_active) ?? []

  const saleTotal = (sale: Sale) =>
    sale.items?.reduce((sum, i) => sum + i.unit_price * i.quantity, 0) ?? 0

  const openAdd = () => {
    setForm({ customer_name: '', customer_phone: '', notes: '' })
    setQuantities({})
    setFormErrors({})
    setAddModal(true)
  }

  const handleAddSale = async () => {
    const errs: Record<string, string> = {}
    if (!form.customer_name.trim()) errs.customer_name = 'Required'
    if (!form.customer_phone.trim()) errs.customer_phone = 'Required'
    if (Object.keys(errs).length) { setFormErrors(errs); return }

    const items = activeServices
      .filter((s) => (quantities[s.id] ?? 0) > 0)
      .map((s) => ({ service_id: s.id, service_name: s.name, unit_price: s.price, quantity: quantities[s.id] }))

    if (!items.length) { setFormErrors({ items: 'Add at least one item' }); return }

    await addSale({ provider_id: provider.id, ...form, items })
    setAddModal(false)
  }

  const handleStatusChange = async (status: SaleStatus) => {
    if (!selected) return
    await updateStatus({ id: selected.id, provider_id: provider.id, status })
    setSelected((p) => p ? { ...p, status } : null)
  }

  const handlePaymentChange = async (payment_status: PaymentStatus) => {
    if (!selected) return
    await updateStatus({ id: selected.id, provider_id: provider.id, payment_status })
    setSelected((p) => p ? { ...p, payment_status } : null)
  }

  if (isLoading) return <Spinner />

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-[#1C1C1E]">Sales</h1>
        <Button size="sm" onClick={openAdd}>+ New Sale</Button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {(['all', ...SALE_STATUSES] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              filter === s ? 'bg-[#4A6FA5] text-white' : 'bg-white border border-[#E5E7EB] text-[#6B7280] hover:border-[#4A6FA5]'
            }`}
          >
            {s === 'all' ? 'All' : statusLabel[s]}
          </button>
        ))}
      </div>

      {!filtered.length ? (
        <EmptyState icon={<span className="text-4xl">💰</span>} message="No sales recorded." action="New Sale" onAction={openAdd} />
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((sale) => (
            <Card key={sale.id} className="p-4 cursor-pointer hover:border-[#4A6FA5] transition-colors" onClick={() => setSelected(sale)}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[#4A6FA5]">{sale.reference}</p>
                  <p className="text-sm font-semibold text-[#1C1C1E] mt-0.5">{sale.customer_name}</p>
                  <p className="text-xs text-[#6B7280] mt-0.5">{formatShortDate(sale.created_at)}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <p className="text-sm font-bold text-[#1C1C1E]">{formatAmount(saleTotal(sale))}</p>
                  <Badge label={statusLabel[sale.status]} className={statusColors[sale.status]} />
                  <Badge label={statusLabel[sale.payment_status] ?? sale.payment_status} className={statusColors[sale.payment_status]} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Detail modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.reference ?? ''}>
        {selected && (
          <div>
            <InfoRow label="Customer" value={selected.customer_name} />
            <InfoRow label="Phone" value={selected.customer_phone} />
            <InfoRow label="Date" value={formatShortDate(selected.created_at)} />
            {selected.notes && <InfoRow label="Notes" value={selected.notes} />}

            <SectionHeader title="Items" />
            {selected.items?.map((item) => (
              <div key={item.id} className="flex justify-between text-sm py-1.5 border-b border-[#F3F4F6] last:border-0">
                <span>{item.service_name} × {item.quantity}</span>
                <span className="font-semibold">{formatAmount(item.unit_price * item.quantity)}</span>
              </div>
            ))}
            <div className="flex justify-between text-sm font-bold mt-2 pt-2 border-t border-[#E5E7EB]">
              <span>Total</span>
              <span className="text-[#4A6FA5]">{formatAmount(saleTotal(selected))}</span>
            </div>

            <SectionHeader title="Order Status" />
            <div className="flex flex-wrap gap-2 mb-4">
              {SALE_STATUSES.map((s) => (
                <button key={s} onClick={() => handleStatusChange(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    selected.status === s ? `${statusColors[s]} border-transparent` : 'bg-white border-[#E5E7EB] text-[#6B7280] hover:border-[#4A6FA5]'
                  }`}>
                  {statusLabel[s]}
                </button>
              ))}
            </div>

            <SectionHeader title="Payment Status" />
            <div className="flex flex-wrap gap-2">
              {PAY_STATUSES.map((s) => (
                <button key={s} onClick={() => handlePaymentChange(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    selected.payment_status === s ? `${statusColors[s]} border-transparent` : 'bg-white border-[#E5E7EB] text-[#6B7280] hover:border-[#4A6FA5]'
                  }`}>
                  {statusLabel[s] ?? s}
                </button>
              ))}
            </div>
            <div className="mt-4">
              <Button variant="secondary" size="sm" onClick={() => setSelected(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add sale modal */}
      <Modal open={addModal} onClose={() => setAddModal(false)} title="New Sale">
        <div className="flex flex-col gap-4">
          <Input label="Customer Name" value={form.customer_name} onChange={(e) => setForm((f) => ({ ...f, customer_name: e.target.value }))} error={formErrors.customer_name} />
          <Input label="Phone Number" type="tel" value={form.customer_phone} onChange={(e) => setForm((f) => ({ ...f, customer_phone: e.target.value }))} error={formErrors.customer_phone} />

          <SectionHeader title="Items" />
          {!activeServices.length ? (
            <p className="text-sm text-[#6B7280]">No active services. Add services first.</p>
          ) : (
            activeServices.map((svc) => (
              <div key={svc.id} className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{svc.name}</p>
                  <p className="text-xs text-[#6B7280]">{formatAmount(svc.price)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setQuantities((q) => ({ ...q, [svc.id]: Math.max(0, (q[svc.id] ?? 0) - 1) }))}
                    className="w-7 h-7 rounded-lg border border-[#E5E7EB] flex items-center justify-center text-[#6B7280] hover:border-[#4A6FA5]"
                  >−</button>
                  <span className="w-6 text-center text-sm font-semibold">{quantities[svc.id] ?? 0}</span>
                  <button
                    onClick={() => setQuantities((q) => ({ ...q, [svc.id]: (q[svc.id] ?? 0) + 1 }))}
                    className="w-7 h-7 rounded-lg border border-[#E5E7EB] flex items-center justify-center text-[#6B7280] hover:border-[#4A6FA5]"
                  >+</button>
                </div>
              </div>
            ))
          )}
          {formErrors.items && <p className="text-xs text-red-500">{formErrors.items}</p>}

          <Textarea label="Notes (optional)" value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setAddModal(false)}>Cancel</Button>
            <Button onClick={handleAddSale} loading={adding}>Record Sale</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
