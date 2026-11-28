import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { useCustomerBookings, useMarkBookingPaid } from '../../hooks/useData'
import { supabase } from '../../lib/supabase'
import { launchPaystack } from '../../lib/paystack'
import { formatAmount, formatDate, generateReference, statusColors, statusLabel } from '../../lib/utils'
import { Badge, Button, Card, InfoRow, Modal, Spinner } from '../../components/ui'
import type { BookingStatus } from '../../types'
import type { CustomerBookingNotification } from '../../hooks/useData'

const ALL_STATUSES: BookingStatus[] = ['pending', 'confirmed', 'processing', 'ready', 'completed', 'cancelled']
const PROGRESS_STEPS: BookingStatus[] = ['pending', 'confirmed', 'processing', 'ready', 'completed']

export default function CustomerBookingsPage() {
  const customer = useAuthStore((s) => s.customer)
  const { data: bookings, isLoading } = useCustomerBookings(customer?.phone)
  const { mutateAsync: markPaid } = useMarkBookingPaid()

  const [filter, setFilter] = useState<BookingStatus | 'all'>('all')
  const [selected, setSelected] = useState<CustomerBookingNotification | null>(null)
  const [payError, setPayError] = useState<string | null>(null)

  const filtered = bookings?.filter((b) => filter === 'all' || b.status === filter) ?? []

  const handlePayBooking = async (b: CustomerBookingNotification) => {
    setPayError(null)
    const amount = b.service?.price
    if (!amount || amount <= 0) {
      setPayError('Service price is unavailable for this booking.')
      return
    }
    const { data: userData } = await supabase.auth.getUser()
    const email = userData.user?.email ?? `${b.customer_phone}@customer.laundry.local`
    const payRef = generateReference('PAY')

    const res = launchPaystack({
      email,
      amountGhs: amount,
      reference: payRef,
      metadata: {
        booking_reference: b.reference,
        customer_name: b.customer_name,
        service_name: b.service?.name,
      },
      onSuccess: (ref) => {
        void markPaid({
          id: b.id,
          reference: b.reference,
          customer_phone: b.customer_phone,
          payment_reference: ref,
        }).then(() => {
          setSelected((prev) =>
            prev && prev.reference === b.reference
              ? { ...prev, payment_status: 'paid', payment_reference: ref }
              : prev
          )
        })
      },
    })
    if (!res.ok) {
      setPayError(res.error)
    }
  }

  if (isLoading) return <Spinner />

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Bookings</h1>
          <p className="text-sm text-slate-500 mt-1">Keep track of your active and completed laundry orders.</p>
        </div>
        <Link to="/">
          <Button size="sm">+ New Booking</Button>
        </Link>
      </div>

      {/* Filter pills */}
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

      {payError && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 flex items-center justify-between gap-3">
          <span>{payError}</span>
          <button onClick={() => setPayError(null)} className="text-red-500 hover:text-red-800 cursor-pointer">✕</button>
        </div>
      )}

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
              ? 'Once you book a laundry service, you can track its progress here.'
              : 'There are currently no bookings with this status.'}
          </p>
          {filter !== 'all' ? (
            <Button variant="ghost" size="sm" onClick={() => setFilter('all')} className="mt-4">
              View all bookings
            </Button>
          ) : (
            <Link to="/" className="mt-4">
              <Button size="sm">Browse Laundry Providers</Button>
            </Link>
          )}
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((b) => (
            <Card
              key={b.id || b.reference}
              className="p-4 cursor-pointer hover:border-teal-300 hover:shadow-sm transition-all"
              onClick={() => setSelected(b)}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-teal-700">{b.reference}</p>
                    {b.provider?.name && (
                      <span className="text-xs text-slate-400">· {b.provider.name}</span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">
                    {b.service?.name ?? 'Laundry Service'}
                    {b.service?.price !== undefined && (
                      <span className="ml-2 text-xs font-semibold text-teal-700">
                        {formatAmount(b.service.price)}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {formatDate(b.booking_date)} · {b.slot_start_time} – {b.slot_end_time}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <Badge label={statusLabel[b.status]} className={statusColors[b.status]} />
                  {b.payment_status === 'paid' ? (
                    <Badge label="Paid" className="bg-emerald-50 text-emerald-700 border border-emerald-200" />
                  ) : b.status !== 'cancelled' && b.service?.price ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        void handlePayBooking(b)
                      }}
                      className="px-2.5 py-1 rounded-lg bg-teal-600 text-white text-[11px] font-semibold hover:bg-teal-700 transition-colors cursor-pointer"
                    >
                      Pay {formatAmount(b.service.price)}
                    </button>
                  ) : null}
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
            <div className="mb-4 flex items-center justify-between">
              <Badge label={statusLabel[selected.status]} className={statusColors[selected.status]} />
              {selected.provider?.name && (
                <span className="text-xs font-medium text-slate-500">{selected.provider.name}</span>
              )}
            </div>

            {selected.status !== 'cancelled' && (
              <div className="mb-5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2.5">Order Progress</p>
                <div className="flex items-center justify-between gap-1">
                  {PROGRESS_STEPS.map((step, idx) => {
                    const currentIdx = PROGRESS_STEPS.indexOf(selected.status)
                    const done = idx <= currentIdx
                    return (
                      <div key={step} className="flex-1 flex flex-col items-center gap-1">
                        <div className={`w-full h-1.5 rounded-full ${done ? 'bg-teal-600' : 'bg-slate-200'}`} />
                        <span className={`text-[10px] font-medium ${done ? 'text-teal-700' : 'text-slate-400'}`}>
                          {statusLabel[step]}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            <InfoRow label="Service" value={selected.service?.name ?? '—'} />
            {selected.service?.price !== undefined && (
              <InfoRow label="Price" value={formatAmount(selected.service.price)} />
            )}
            <InfoRow label="Date" value={formatDate(selected.booking_date)} />
            <InfoRow label="Time" value={`${selected.slot_start_time} – ${selected.slot_end_time}`} />
            <InfoRow label="Name" value={selected.customer_name} />
            <InfoRow label="Phone" value={selected.customer_phone} />
            {selected.notes && <InfoRow label="Notes" value={selected.notes} />}
            <div className="flex justify-between items-center py-2.5 border-b border-[#E5E7EB]">
              <span className="text-sm text-[#6B7280]">Payment</span>
              <Badge
                label={selected.payment_status === 'paid' ? 'Paid via Paystack' : 'Unpaid'}
                className={selected.payment_status === 'paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}
              />
            </div>

            <div className="mt-5 flex justify-end gap-2">
              {selected.payment_status !== 'paid' && selected.status !== 'cancelled' && selected.service?.price && (
                <Button size="sm" onClick={() => void handlePayBooking(selected)}>
                  Pay {formatAmount(selected.service.price)} with Paystack
                </Button>
              )}
              <Button variant="secondary" size="sm" onClick={() => setSelected(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
