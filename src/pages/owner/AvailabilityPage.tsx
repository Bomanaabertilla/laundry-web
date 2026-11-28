import { useAuthStore } from '../../store/authStore'
import {
  useAvailability, useAddAvailabilityDay, useUpdateAvailabilityDay, useDeleteAvailabilityDay,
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
  const { mutateAsync: deleteDay } = useDeleteAvailabilityDay()
  const { mutateAsync: addSlot, isPending: addingSlot } = useAddSlot()
  const { mutateAsync: updateSlot, isPending: updatingSlot } = useUpdateSlot()
  const { mutateAsync: deleteSlot } = useDeleteSlot()

  const [slotModal, setSlotModal] = useState<{ open: boolean; dayId?: string; slot?: TimeSlot }>({ open: false })
  const [slotForm, setSlotForm] = useState({ start_time: '09:00', end_time: '10:00', capacity: '' })
  const [slotErrors, setSlotErrors] = useState<Record<string, string>>({})
  const [dayError, setDayError] = useState<string | null>(null)

  const daysByName = new Map(days?.map((d) => [dateToDayName(d.date), d]) ?? [])

  const handleToggleDay = async (dayName: string) => {
    setDayError(null)
    const existingDay = daysByName.get(dayName)
    if (existingDay) {
      if (existingDay.slots?.some((s) => s.booked_count > 0)) {
        setDayError(`Cannot remove ${dayName} because it has existing bookings.`)
        return
      }
      try {
        await deleteDay({ id: existingDay.id, provider_id: provider.id })
      } catch {
        setDayError(`Cannot remove ${dayName} because it has associated bookings.`)
      }
      return
    }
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
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Availability</h1>
        <p className="text-sm text-slate-500 mt-1">Select your operating days and manage time slots for bookings.</p>
      </div>

      {/* Day of week selector */}
      <Card className="p-5 mb-6">
        <div className="flex items-center justify-between mb-3.5">
          <p className="text-sm font-semibold text-slate-800">Weekly Operating Days</p>
          <span className="text-xs text-slate-400">Click to toggle</span>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {WEEK_DAYS.map((day) => {
            const active = daysByName.has(day)
            return (
              <button
                key={day}
                onClick={() => handleToggleDay(day)}
                className={`py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer active:scale-[0.97]
                  ${active
                    ? 'bg-gradient-to-b from-teal-500 to-teal-600 text-white border-teal-600 shadow-sm shadow-teal-600/20 hover:from-teal-600 hover:to-teal-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-teal-400 hover:text-teal-700 hover:bg-teal-50/50'
                  }`}
              >
                {day}
              </button>
            )
          })}
        </div>
        {dayError && (
          <p className="mt-3 text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{dayError}</p>
        )}
      </Card>

      {!days?.length ? (
        <EmptyState
          icon={<span className="text-4xl">📅</span>}
          message="No availability set. Select a day above to get started."
        />
      ) : (
        <div className="flex flex-col gap-4">
          {days.map((day) => (
            <Card key={day.id} className="p-5">
              <div className="flex items-center justify-between mb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-teal-50 text-teal-700 text-xs font-bold border border-teal-100">
                    {dateToDayName(day.date)}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{dateToDayName(day.date)}</p>
                    <p className="text-xs text-slate-400">{day.date}</p>
                  </div>
                </div>
                <Badge
                  label={day.is_published ? '● Published' : 'Draft'}
                  className={
                    day.is_published
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-sky-50 text-sky-700 border border-sky-200'
                  }
                />
              </div>

              <div className="flex flex-col gap-2">
                {day.slots?.map((slot) => (
                  <div
                    key={slot.id}
                    className="flex items-center gap-3 bg-slate-50/80 hover:bg-teal-50/30 rounded-xl px-3.5 py-2.5 border border-slate-200/70 transition-colors"
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                      <svg className="w-4 h-4 text-teal-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {slot.start_time} – {slot.end_time}
                    </div>
                    <div className="flex items-center gap-1.5 ml-1">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200/60">
                        Cap: {slot.capacity}
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                        Booked: {slot.booked_count}
                      </span>
                    </div>
                    <div className="ml-auto flex gap-1">
                      <button
                        onClick={() => openSlotModal(day.id, slot)}
                        title="Edit slot"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-teal-700 hover:bg-teal-50 transition-colors cursor-pointer"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                      </button>
                      {!day.is_published && (
                        <button
                          onClick={() => handleDeleteSlot(slot)}
                          title="Delete slot"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                {!day.is_published ? (
                  <Button variant="ghost" size="sm" onClick={() => openSlotModal(day.id)}>+ Add Slot</Button>
                ) : (
                  <span className="text-xs text-slate-400">Published — edit existing slots or unpublish to add more</span>
                )}
                <Button
                  variant={day.is_published ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={() => handleTogglePublish(day)}
                >
                  {day.is_published ? 'Unpublish' : 'Publish'}
                </Button>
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
