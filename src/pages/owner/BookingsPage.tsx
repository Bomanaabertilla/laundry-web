import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useBookings, useUpdateBookingStatus } from '../../hooks/useData'
import { formatDate, statusColors, statusLabel } from '../../lib/utils'
import { Badge, Spinner, Card, Modal, InfoRow, Button } from '../../components/ui'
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
    await updateStatus({
      id: selected.id,
      provider_id: provider.id,
      status,
      customer_phone: selected.customer_phone,
      reference: selected.reference,
    })
    setSelected((prev) => prev ? { ...prev, status } : null)
  }

  if (isLoading) return <Spinner />

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Bookings</h1>
        <p className="text-sm text-slate-500 mt-1">Track and update customer laundry reservations.</p>
      </div>

      {/* Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-5">
        {(['all', ...ALL_STATUSES] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              filter === s
                ? 'bg-teal-600 text-white shadow-2xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-teal-300 hover:text-teal-700'
            }`}
          >
            {s === 'all' ? 'All' : statusLabel[s]}
          </button>
        ))}
      </div>

      {!filtered.length ? (
        <Card className="px-6 py-14 flex flex-col items-center justify-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center mb-4">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <p className="text-base font-semibold text-slate-900">
            {filter === 'all' ? 'No bookings yet' : `No ${statusLabel[filter].toLowerCase()} bookings`}
          </p>
          <p className="text-sm text-slate-500 mt-1 max-w-xs">
            {filter === 'all'
              ? 'Customer bookings will appear here as soon as someone reserves a slot.'
              : 'There are currently no bookings with this status.'}
          </p>
          {filter !== 'all' && (
            <Button variant="ghost" size="sm" onClick={() => setFilter('all')} className="mt-4">
              View all bookings
            </Button>
          )}
        </Card>
      ) : (
        <div className="flex flex-col gap-2.5">
          {filtered.map((b) => (
            <Card
              key={b.id}
              className="p-4 cursor-pointer hover:border-teal-300 hover:shadow-sm transition-all"
              onClick={() => setSelected(b)}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-teal-700">{b.reference}</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">{b.customer_name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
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

            <p className="text-xs font-semibold text-slate-500 tracking-wider uppercase mt-5 mb-3">Update Status</p>
            <div className="flex flex-wrap gap-2">
              {ALL_STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => handleStatusChange(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    selected.status === s
                      ? `${statusColors[s]} border-transparent`
                      : 'bg-white border-slate-200 text-slate-600 hover:border-teal-300'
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
