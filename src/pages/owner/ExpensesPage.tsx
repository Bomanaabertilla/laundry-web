import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useExpenses, useAddExpense, useUpdateExpense, useDeleteExpense } from '../../hooks/useData'
import { formatAmount, formatShortDate, EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../../lib/utils'
import { Button, Input, Textarea, Select, Modal, EmptyState, Spinner, Card } from '../../components/ui'
import type { Expense } from '../../types'

const emptyForm = {
  description: '', amount: '', category: EXPENSE_CATEGORIES[0],
  date: new Date().toISOString().split('T')[0], payment_method: PAYMENT_METHODS[0], notes: '',
}

export default function ExpensesPage() {
  const provider = useAuthStore((s) => s.provider)!
  const { data: expenses, isLoading } = useExpenses(provider.id)
  const { mutateAsync: addExpense, isPending: adding } = useAddExpense()
  const { mutateAsync: updateExpense, isPending: updating } = useUpdateExpense()
  const { mutateAsync: deleteExpense } = useDeleteExpense()

  const [modal, setModal] = useState<{ open: boolean; expense?: Expense }>({ open: false })
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const total = expenses?.reduce((sum, e) => sum + e.amount, 0) ?? 0

  const openAdd = () => { setForm(emptyForm); setErrors({}); setModal({ open: true }) }
  const openEdit = (expense: Expense) => {
    setForm({
      description: expense.description,
      amount: String(expense.amount),
      category: expense.category,
      date: expense.date,
      payment_method: expense.payment_method,
      notes: expense.notes ?? '',
    })
    setErrors({})
    setModal({ open: true, expense })
  }

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }))

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.description.trim()) e.description = 'Required'
    const amt = parseFloat(form.amount)
    if (!form.amount || isNaN(amt) || amt <= 0) e.amount = 'Must be greater than 0'
    if (!form.date) e.date = 'Required'
    return e
  }

  const handleSave = async () => {
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    const payload = {
      provider_id: provider.id,
      description: form.description.trim(),
      amount: parseFloat(form.amount),
      category: form.category,
      date: form.date,
      payment_method: form.payment_method,
      notes: form.notes.trim() || null,
    }
    if (modal.expense) {
      await updateExpense({ id: modal.expense.id, ...payload })
    } else {
      await addExpense(payload)
    }
    setModal({ open: false })
  }

  const handleDelete = async (expense: Expense) => {
    if (!confirm(`Delete "${expense.description}"?`)) return
    await deleteExpense({ id: expense.id, provider_id: provider.id })
  }

  if (isLoading) return <Spinner />

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-[#1C1C1E]">Expenses</h1>
        <Button size="sm" onClick={openAdd}>+ Add Expense</Button>
      </div>

      {/* Total */}
      {!!expenses?.length && (
        <Card className="p-4 mb-4 flex items-center justify-between">
          <span className="text-sm text-[#6B7280]">Total Expenses</span>
          <span className="text-lg font-bold text-red-500">{formatAmount(total)}</span>
        </Card>
      )}

      {!expenses?.length ? (
        <EmptyState icon={<span className="text-4xl">🧾</span>} message="No expenses recorded." action="Add Expense" onAction={openAdd} />
      ) : (
        <div className="flex flex-col gap-2">
          {expenses.map((exp) => (
            <Card key={exp.id} className="px-4 py-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-sm shrink-0">🧾</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#1C1C1E] truncate">{exp.description}</p>
                <p className="text-xs text-[#6B7280]">{exp.category} · {formatShortDate(exp.date)}</p>
              </div>
              <span className="text-sm font-bold text-red-500 shrink-0">{formatAmount(exp.amount)}</span>
              <div className="flex gap-1">
                <button onClick={() => openEdit(exp)} className="p-1.5 text-[#6B7280] hover:text-[#1C1C1E] transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                </button>
                <button onClick={() => handleDelete(exp)} className="p-1.5 text-[#6B7280] hover:text-red-500 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modal.open} onClose={() => setModal({ open: false })} title={modal.expense ? 'Edit Expense' : 'Add Expense'}>
        <div className="flex flex-col gap-4">
          <Input label="Description" placeholder="e.g. Detergent purchase" value={form.description} onChange={set('description')} error={errors.description} />
          <Input label="Amount" prefix="₵" type="number" step="0.01" min="0.01" placeholder="0.00" value={form.amount} onChange={set('amount')} error={errors.amount} />
          <Select
            label="Category"
            value={form.category}
            onChange={set('category')}
            options={EXPENSE_CATEGORIES.map((c) => ({ value: c, label: c }))}
          />
          <Input label="Date" type="date" value={form.date} onChange={set('date')} error={errors.date} />
          <Select
            label="Payment Method"
            value={form.payment_method}
            onChange={set('payment_method')}
            options={PAYMENT_METHODS.map((m) => ({ value: m, label: m }))}
          />
          <Textarea label="Notes (optional)" value={form.notes} onChange={set('notes')} />
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setModal({ open: false })}>Cancel</Button>
            <Button onClick={handleSave} loading={adding || updating}>{modal.expense ? 'Save' : 'Add'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
