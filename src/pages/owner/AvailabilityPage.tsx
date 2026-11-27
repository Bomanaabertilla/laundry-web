import { useAuthStore } from '../../store/authStore'
import {
  useAvailability, useAddAvailabilityDay, useUpdateAvailabilityDay,
  useAddSlot, useUpdateSlot, useDeleteSlot,
} from '../../hooks/useData'
import { Button, Input, Modal, EmptyState, Spinner, Card, Badge } from '../../components/ui'
import type { AvailabilityDay, TimeSlot } from '../../types'
import { useState } from 'react'

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
// JS getDay(): 0=Sun,1=Mon,...,6=Sat — map to our Mon-first order
const DAY_INDEX: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 0 }

function nextDateForDay(dayName: string): string {
  const target = DAY_INDEX[dayName]
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diff = (target - today.getDay() + 7) % 7
  const d = new Date(today)
  d.setDate(today.getDate() + (diff === 0 ? 0 : diff))
  return d.toISOString().split('T')[0]
}

function dateToDayName(date: string): string {
  const d = new Date(date + 'T00:00:00')
  return WEEK_DAYS.find((n) => DAY_INDEX[n] === d.getDay()) ?? ''
}

export default function AvailabilityPage() {
  const provider = useAuthStore((s) => s.provider)!
  const { data: days, isLoading } = useAvailability(provider.id)
  const { mutateAsync: addDay } = useAddAvailabilityDay()
  const { mutateAsync: updateDay } = useUpdateAvailabilityDay()
  const { mutateAsync: addSlot, isPending: addingSlot } = useAddSlot()
  const { mutateAsync: updateSlot, isPending: updatingSlot } = useUpdateSlot()
  const { mutateAsync: deleteSlot } = useDeleteSlot()

  const [slotModal, setSlotModal] = useState<{ open: boolean; dayId?: string; slot?: TimeSlot }>({ open: false })
  const [slotForm, setSlotForm] = useState({ start_time: '09:00', end_time: '10:00', capacity: '' })
  const [slotErrors, setSlotErrors] = useState<Record<string, string>>({})

  const addedDayNames = new Set(days?.map((d) => dateToDayName(d.date)) ?? [])

  const handleToggleDay = async (dayName: string) => {
    if (addedDayNames.has(dayName)) return
    await addDay({ provider_id: provider.id, date: nextDateForDay(dayName) })
  }

  const handleTogglePublish = async (day: AvailabilityDay) => {
    if (!day.is_published && !day.slots?.length) {
      alert('Add at least one time slot before publishing.')
      return
    }
    await updateDay({ id: day.id, provider_id: provider.id, is_published: !day.is_published })
  }

  const openSlotModal = (dayId: string, slot?: TimeSlot) => {
    setSlotForm(slot
      ? { start_time: slot.start_time, end_time: slot.end_time, capacity: String(slot.capacity) }
      : { start_time: '09:00', end_time: '10:00', capacity: '' }
    )
    setSlotErrors({})
    setSlotModal({ open: true, dayId, slot })
  }

  const handleSaveSlot = async () => {
    const errs: Record<string, string> = {}
    const cap = parseInt(slotForm.capacity)
    if (!slotForm.start_time) errs.start_time = 'Required'
    if (!slotForm.end_time) errs.end_time = 'Required'
    if (!slotForm.capacity || isNaN(cap) || cap < 1) errs.capacity = 'Must be ≥ 1'
    if (Object.keys(errs).length) { setSlotErrors(errs); return }

    if (slotModal.slot) {
      await updateSlot({ id: slotModal.slot.id, provider_id: provider.id, start_time: slotForm.start_time, end_time: slotForm.end_time, capacity: cap })
    } else {
      await addSlot({ provider_id: provider.id, availability_day_id: slotModal.dayId!, start_time: slotForm.start_time, end_time: slotForm.end_time, capacity: cap })
    }
    setSlotModal({ open: false })
  }

  const handleDeleteSlot = async (slot: TimeSlot) => {
    if (!confirm('Remove this time slot?')) return
    await deleteSlot({ id: slot.id, provider_id: provider.id })
  }

  if (isLoading) return <Spinner />

  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-bold text-[#1C1C1E] mb-5">Availability</h1>

      {/* Day of week selector */}
      <Card className="p-4 mb-5">
        <p className="text-sm font-medium text-[#1C1C1E] mb-3">Select available days</p>
        <div className="grid grid-cols-7 gap-1.5">
          {WEEK_DAYS.map((day) => {
            const active = addedDayNames.has(day)
            return (
              <button
                key={day}
                onClick={() => handleToggleDay(day)}
                disabled={active}
                className={`py-2.5 rounded-lg border text-xs font-semibold transition-colors
                  ${active
                    ? 'bg-[#4A6FA5] text-white border-[#4A6FA5] cursor-default'
                    : 'bg-white text-[#1C1C1E] border-[#E5E7EB] hover:border-[#4A6FA5] hover:text-[#4A6FA5]'
                  }`}
              >
                {day}
              </button>
            )
          })}
        </div>
      </Card>

      {!days?.length ? (
        <EmptyState
          icon={<span className="text-4xl">📅</span>}
          message="No availability set. Select a day above to get started."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {days.map((day) => (
            <Card key={day.id} className="p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-[#1C1C1E]">
                  {dateToDayName(day.date)}
                </p>
                <Badge
                  label={day.is_published ? 'Published' : 'Draft'}
                  className={day.is_published ? 'bg-green-100 text-green-700' : 'bg-[#F3F4F6] text-[#6B7280]'}
                />
              </div>

              <div className="flex flex-col gap-2 mb-3">
                {day.slots?.map((slot) => (
                  <div key={slot.id} className="flex items-center gap-2 bg-[#F8F9FA] rounded-lg px-3 py-2 border border-[#E5E7EB]">
                    <span className="text-sm font-medium text-[#1C1C1E]">{slot.start_time} – {slot.end_time}</span>
                    <span className="text-xs text-[#6B7280] ml-1">Cap: {slot.capacity} · Booked: {slot.booked_count}</span>
                    <div className="ml-auto flex gap-1">
                      <button onClick={() => openSlotModal(day.id, slot)} className="p-1 text-[#6B7280] hover:text-[#1C1C1E]">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                      </button>
                      <button onClick={() => handleDeleteSlot(slot)} className="p-1 text-[#6B7280] hover:text-red-500">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => openSlotModal(day.id)}>+ Add Slot</Button>
                <div className="ml-auto">
                  <Button
                    variant={day.is_published ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() => handleTogglePublish(day)}
                  >
                    {day.is_published ? 'Unpublish' : 'Publish'}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={slotModal.open} onClose={() => setSlotModal({ open: false })} title={slotModal.slot ? 'Edit Slot' : 'Add Time Slot'}>
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Start Time" type="time" value={slotForm.start_time} onChange={(e) => setSlotForm((f) => ({ ...f, start_time: e.target.value }))} error={slotErrors.start_time} />
            <Input label="End Time" type="time" value={slotForm.end_time} onChange={(e) => setSlotForm((f) => ({ ...f, end_time: e.target.value }))} error={slotErrors.end_time} />
          </div>
          <Input label="Max Capacity" type="number" min="1" placeholder="e.g. 5" value={slotForm.capacity} onChange={(e) => setSlotForm((f) => ({ ...f, capacity: e.target.value }))} error={slotErrors.capacity} />
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setSlotModal({ open: false })}>Cancel</Button>
            <Button onClick={handleSaveSlot} loading={addingSlot || updatingSlot}>{slotModal.slot ? 'Save' : 'Add'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
