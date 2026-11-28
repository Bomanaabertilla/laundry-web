import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { useCustomerBookings, useMarkBookingPaid, type CustomerBookingNotification } from '../../hooks/useData'
import { supabase } from '../../lib/supabase'
import { launchPaystack } from '../../lib/paystack'
import { formatAmount, formatDate, generateReference, statusColors, statusLabel } from '../../lib/utils'
import { Badge, Button, Card, InfoRow, Modal, Spinner } from '../../components/ui'

export default function CustomerPaymentsPage() {
  const customer = useAuthStore((s) => s.customer)
  const { data: bookings, isLoading } = useCustomerBookings(customer?.phone)
  const { mutateAsync: markPaid, isPending: isMarkingPaid } = useMarkBookingPaid()

  const [filter, setFilter] = useState<'all' | 'unpaid' | 'paid'>('all')
  const [selectedReceipt, setSelectedReceipt] = useState<CustomerBookingNotification | null>(null)
  const [payingRef, setPayingRef] = useState<string | null>(null)
  const [payError, setPayError] = useState<string | null>(null)

  const allBookings = bookings ?? []
  const paidBookings = allBookings.filter((b) => b.payment_status === 'paid')
  const unpaidBookings = allBookings.filter((b) => b.payment_status !== 'paid' && b.status !== 'cancelled')

  const totalPaidAmount = paidBookings.reduce((sum, b) => sum + (b.service?.price ?? 0), 0)
  const pendingAmount = unpaidBookings.reduce((sum, b) => sum + (b.service?.price ?? 0), 0)

  const filtered = allBookings.filter((b) => {
    if (filter === 'paid') return b.payment_status === 'paid'
    if (filter === 'unpaid') return b.payment_status !== 'paid' && b.status !== 'cancelled'
    return true
  })

  const handlePay = async (b: CustomerBookingNotification) => {
    setPayError(null)
    const amount = b.service?.price
    if (!amount || amount <= 0) {
      setPayError('Service price is unavailable for this booking.')
      return
    }

    setPayingRef(b.reference)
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
      onSuccess: async (ref) => {
        try {
          await markPaid({
            id: b.id,
            reference: b.reference,
            customer_phone: b.customer_phone,
            payment_reference: ref,
          })
        } finally {
          setPayingRef(null)
        }
      },
      onClose: () => {
        setPayingRef(null)
      },
    })

    if (!res.ok) {
      setPayError(res.error)
      setPayingRef(null)
    }
  }

  if (isLoading) return <Spinner />

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Payments & Invoices</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track your payments, pay for orders securely via Paystack, and view receipts.
          </p>
        </div>
        <Link to="/bookings">
          <Button variant="secondary" size="sm">
            View All Bookings
          </Button>
        </Link>
      </div>

      {/* Payment Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-7">
        <Card className="p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 bg-emerald-50 text-emerald-600 border-emerald-100">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">Total Paid</p>
            <p className="text-xl font-bold mt-0.5 tabular-nums text-emerald-700 truncate">
              {formatAmount(totalPaidAmount)}
            </p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 bg-amber-50 text-amber-600 border-amber-100">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">Unpaid / Pending</p>
            <p className="text-xl font-bold mt-0.5 tabular-nums text-amber-700 truncate">
              {formatAmount(pendingAmount)}
              <span className="text-xs font-normal text-slate-400 ml-1.5">
                ({unpaidBookings.length} {unpaidBookings.length === 1 ? 'order' : 'orders'})
              </span>
            </p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 bg-teal-50 text-teal-600 border-teal-100">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">Payment Method</p>
            <p className="text-sm font-bold mt-0.5 text-teal-800 flex items-center gap-1.5">
              <span>Paystack</span>
              <span className="text-[10px] font-medium bg-teal-100 text-teal-700 px-1.5 py-0.5 rounded">MoMo / Card</span>
            </p>
          </div>
        </Card>
      </div>

      {payError && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 flex items-center justify-between gap-3">
          <span>{payError}</span>
          <button onClick={() => setPayError(null)} className="text-red-500 hover:text-red-800 cursor-pointer font-bold">
            ✕
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 pb-2 mb-5">
        {[
          { key: 'all', label: `All Orders (${allBookings.length})` },
          { key: 'unpaid', label: `Unpaid (${unpaidBookings.length})` },
          { key: 'paid', label: `Paid (${paidBookings.length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key as typeof filter)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              filter === tab.key
                ? 'bg-teal-600 text-white shadow-2xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-teal-300 hover:text-teal-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Transactions List */}
      {!filtered.length ? (
        <Card className="px-6 py-14 flex flex-col items-center justify-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center mb-4">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          </div>
          <p className="text-base font-semibold text-slate-900">
            {filter === 'all'
              ? 'No payment records yet'
              : filter === 'unpaid'
              ? 'No pending payments!'
              : 'No completed payments yet'}
          </p>
          <p className="text-sm text-slate-500 mt-1 max-w-sm">
            {filter === 'all'
              ? 'When you book a laundry service, you can pay online with Paystack and access receipts right here.'
              : filter === 'unpaid'
              ? 'All your active bookings have been fully paid for.'
              : 'Payments you complete via Paystack will show up here.'}
          </p>
          <Link to="/" className="mt-5">
            <Button size="sm">Book a Laundry Service</Button>
          </Link>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((b) => {
            const isPaid = b.payment_status === 'paid'
            const price = b.service?.price ?? 0
            const isProcessingThis = payingRef === b.reference || (isMarkingPaid && payingRef === b.reference)

            return (
              <Card key={b.id || b.reference} className="p-4 hover:border-teal-200 transition-all">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-teal-700 tracking-wide">{b.reference}</span>
                      {b.provider?.name && (
                        <span className="text-xs text-slate-400">· {b.provider.name}</span>
                      )}
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          isPaid
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {isPaid ? '✓ Paid' : '● Unpaid'}
                      </span>
                      <Badge label={statusLabel[b.status]} className={statusColors[b.status]} />
                    </div>

                    <p className="text-sm font-semibold text-slate-900 mt-1">
                      {b.service?.name ?? 'Laundry Service'}
                    </p>

                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 flex-wrap">
                      <span>Date: {formatDate(b.booking_date)}</span>
                      <span>·</span>
                      <span>Time: {b.slot_start_time.slice(0, 5)} - {b.slot_end_time.slice(0, 5)}</span>
                      {b.payment_reference && (
                        <>
                          <span>·</span>
                          <span className="font-mono text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                            Ref: {b.payment_reference}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    <p className="text-base font-bold text-slate-900 tabular-nums">
                      {formatAmount(price)}
                    </p>

                    <div className="flex items-center gap-2">
                      {isPaid ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setSelectedReceipt(b)}
                        >
                          View Receipt
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => handlePay(b)}
                          loading={isProcessingThis}
                        >
                          Pay with Paystack
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Receipt Modal */}
      {selectedReceipt && (
        <Modal
          open={true}
          onClose={() => setSelectedReceipt(null)}
          title="Payment Receipt"
        >
          <div className="flex flex-col gap-4">
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 text-center">
              <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto mb-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">Payment Successful</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {formatAmount(selectedReceipt.service?.price ?? 0)}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">Paid via Paystack</p>
            </div>

            <div className="border border-slate-100 rounded-xl divide-y divide-slate-100 text-xs">
              <InfoRow label="Booking Reference" value={selectedReceipt.reference} />
              {selectedReceipt.payment_reference && (
                <InfoRow label="Paystack Reference" value={selectedReceipt.payment_reference} />
              )}
              {selectedReceipt.provider?.name && (
                <InfoRow label="Laundry Provider" value={selectedReceipt.provider.name} />
              )}
              <InfoRow label="Service" value={selectedReceipt.service?.name ?? 'Laundry'} />
              <InfoRow label="Booking Date" value={formatDate(selectedReceipt.booking_date)} />
              <InfoRow label="Customer Name" value={selectedReceipt.customer_name} />
              <InfoRow label="Customer Phone" value={selectedReceipt.customer_phone} />
              <InfoRow label="Booking Status" value={statusLabel[selectedReceipt.status]} />
            </div>

            <div className="flex gap-2 justify-end mt-2">
              <Button variant="secondary" size="sm" onClick={() => setSelectedReceipt(null)}>
                Close
              </Button>
              <Button size="sm" onClick={() => window.print()}>
                Print Receipt
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
