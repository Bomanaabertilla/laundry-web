import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useCategories, useAddCategory, useUpdateCategory, useDeleteCategory } from '../../hooks/useData'
import { Button, Input, Modal, EmptyState, Spinner, Card } from '../../components/ui'
import type { Category } from '../../types'

export default function CategoriesPage() {
  const provider = useAuthStore((s) => s.provider)!
  const { data: categories, isLoading } = useCategories(provider.id)
  const { mutateAsync: addCategory, isPending: adding } = useAddCategory()
  const { mutateAsync: updateCategory, isPending: updating } = useUpdateCategory()
  const { mutateAsync: deleteCategory } = useDeleteCategory()

  const [modal, setModal] = useState<{ open: boolean; cat?: Category }>({ open: false })
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const openAdd = () => { setName(''); setError(''); setModal({ open: true }) }
  const openEdit = (cat: Category) => { setName(cat.name); setError(''); setModal({ open: true, cat }) }
  const closeModal = () => setModal({ open: false })

  const handleSave = async () => {
    if (!name.trim()) { setError('Name is required'); return }
    try {
      if (modal.cat) {
        await updateCategory({ id: modal.cat.id, provider_id: provider.id, name: name.trim(), is_active: modal.cat.is_active })
      } else {
        await addCategory({ provider_id: provider.id, name: name.trim() })
      }
      closeModal()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save.')
    }
  }

  const handleToggle = async (cat: Category) => {
    await updateCategory({ id: cat.id, provider_id: provider.id, name: cat.name, is_active: !cat.is_active })
  }

  const handleDelete = async (cat: Category) => {
    if (!confirm(`Delete "${cat.name}"?`)) return
    try {
      await deleteCategory({ id: cat.id, provider_id: provider.id })
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to delete.')
    }
  }

  if (isLoading) return <Spinner />

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-[#1C1C1E]">Categories</h1>
        <Button size="sm" onClick={openAdd}>+ Add Category</Button>
      </div>

      {!categories?.length ? (
        <EmptyState
          icon={<svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h10M7 12h10M7 17h10" /></svg>}
          message="No categories yet. Add one to get started."
          action="Add Category"
          onAction={openAdd}
        />
      ) : (
        <div className="flex flex-col gap-2">
          {categories.map((cat) => (
            <Card key={cat.id} className="px-4 py-3 flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${cat.is_active ? 'bg-[#4A6FA5]/10 text-[#4A6FA5]' : 'bg-[#F3F4F6] text-[#9CA3AF]'}`}>
                🏷
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${cat.is_active ? 'text-[#1C1C1E]' : 'text-[#9CA3AF]'}`}>{cat.name}</p>
                <p className={`text-xs ${cat.is_active ? 'text-green-600' : 'text-[#9CA3AF]'}`}>{cat.is_active ? 'Active' : 'Inactive'}</p>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => openEdit(cat)} className="p-1.5 text-[#6B7280] hover:text-[#1C1C1E] transition-colors" title="Edit">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                </button>
                <button onClick={() => handleToggle(cat)} className="p-1.5 text-[#6B7280] hover:text-[#4A6FA5] transition-colors" title={cat.is_active ? 'Deactivate' : 'Activate'}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={cat.is_active ? 'M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21' : 'M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z'} /></svg>
                </button>
                <button onClick={() => handleDelete(cat)} className="p-1.5 text-[#6B7280] hover:text-red-500 transition-colors" title="Delete">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modal.open} onClose={closeModal} title={modal.cat ? 'Edit Category' : 'Add Category'}>
        <div className="flex flex-col gap-4">
          <Input
            label="Category Name"
            placeholder="e.g. Bedsheets, Jeans, White Shirts"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={error}
            autoFocus
          />
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={closeModal}>Cancel</Button>
            <Button onClick={handleSave} loading={adding || updating}>{modal.cat ? 'Save' : 'Add'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
