import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useBookings, useUpdateBookingStatus } from '../../hooks/useData'
import { formatDate, statusColors, statusLabel } from '../../lib/utils'
import { Badge, EmptyState, Spinner, Card, Modal, InfoRow, Button } from '../../components/ui'
import type { Booking, BookingStatus } from '../../types'

const ALL_STATUSES: BookingStatus[] = ['pending', 'confirmed', 'processing', 'ready', 'completed', 'cancelled']

export default function BookingsPage() {
  const provider = useAuthStore((s) => s.provider)!
  const { data: bookings, isLoading } = useBookings(provider.id)
  const { mutateAsync: updateStatus } = useUpdateBookingStatus()

  const [filter, setFilter] = useState<BookingStatus | 'all'>('all')
  const [selected, setSelected] = useState<Booking | null>(null)

  const filtered = bookings?.filter((b) => filter === 'all' || b.status === filter) ?? []

  const handleStatusChange = async (status: BookingStatus) => {
    if (!selected) return
    await updateStatus({ id: selected.id, provider_id: provider.id, status })
    setSelected((prev) => prev ? { ...prev, status } : null)
  }

  if (isLoading) return <Spinner />

  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-bold text-[#1C1C1E] mb-5">Bookings</h1>

      {/* Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {(['all', ...ALL_STATUSES] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              filter === s
                ? 'bg-[#4A6FA5] text-white'
                : 'bg-white border border-[#E5E7EB] text-[#6B7280] hover:border-[#4A6FA5]'
            }`}
          >
            {s === 'all' ? 'All' : statusLabel[s]}
          </button>
        ))}
      </div>

      {!filtered.length ? (
        <EmptyState icon={<span className="text-4xl">📋</span>} message="No bookings found." />
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((b) => (
            <Card
              key={b.id}
              className="p-4 cursor-pointer hover:border-[#4A6FA5] transition-colors"
              onClick={() => setSelected(b)}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[#4A6FA5]">{b.reference}</p>
                  <p className="text-sm font-semibold text-[#1C1C1E] mt-0.5">{b.customer_name}</p>
                  <p className="text-xs text-[#6B7280] mt-0.5">
                    {(b.service as { name: string } | undefined)?.name ?? '—'} · {formatDate(b.booking_date)} · {b.slot_start_time}
                  </p>
                </div>
                <Badge label={statusLabel[b.status]} className={statusColors[b.status]} />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Detail modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.reference ?? ''}>
        {selected && (
          <div>
            <div className="mb-4">
              <Badge label={statusLabel[selected.status]} className={statusColors[selected.status]} />
            </div>
            <InfoRow label="Customer" value={selected.customer_name} />
            <InfoRow label="Phone" value={selected.customer_phone} />
            <InfoRow label="Service" value={(selected.service as { name: string } | undefined)?.name ?? '—'} />
            <InfoRow label="Date" value={formatDate(selected.booking_date)} />
            <InfoRow label="Time" value={`${selected.slot_start_time} – ${selected.slot_end_time}`} />
            {selected.notes && <InfoRow label="Notes" value={selected.notes} />}

            <p className="text-xs font-semibold text-[#6B7280] tracking-wider uppercase mt-5 mb-3">Update Status</p>
            <div className="flex flex-wrap gap-2">
              {ALL_STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => handleStatusChange(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    selected.status === s
                      ? `${statusColors[s]} border-transparent`
                      : 'bg-white border-[#E5E7EB] text-[#6B7280] hover:border-[#4A6FA5]'
                  }`}
                >
                  {statusLabel[s]}
                </button>
              ))}
            </div>
            <div className="mt-4">
              <Button variant="secondary" size="sm" onClick={() => setSelected(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
