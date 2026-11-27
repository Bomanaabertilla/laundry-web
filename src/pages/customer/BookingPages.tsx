import { useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { useCreateBooking } from '../../hooks/useData'
import { formatAmount, formatDate } from '../../lib/utils'
import { Button, Input, Textarea, Card, InfoRow } from '../../components/ui'
import type { Service, AvailabilityDay, TimeSlot, Booking } from '../../types'

// ── Booking Form ──────────────────────────────────────────────────────────────

export function BookingForm() {
  const location = useLocation()
  const navigate = useNavigate()
  const { providerId, service, day, slot } = location.state as {
    providerId: string
    service: Service
    day: AvailabilityDay
    slot: TimeSlot
  }

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const { mutateAsync: createBooking, isPending } = useCreateBooking()

  const validate = () => {
    const e: Record<string, string> = {}
    if (!name.trim()) e.name = 'Name is required'
    if (!phone.trim()) e.phone = 'Phone number is required'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    try {
      const booking = await createBooking({
        provider_id: providerId,
        service_id: service.id,
        availability_day_id: day.id,
        slot_id: slot.id,
        booking_date: day.date,
        slot_start_time: slot.start_time,
        slot_end_time: slot.end_time,
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        notes: notes.trim() || null,
      })
      navigate('/booking-confirmation', { state: { booking, service } })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message
        : (err as { message?: string })?.message ?? JSON.stringify(err)
      setErrors({ submit: msg })
    }
  }

  return (
    <div className="max-w-lg">
      <button onClick={() => navigate(-1)} className="text-sm text-[#4A6FA5] hover:underline mb-4 flex items-center gap-1">
        ← Back
      </button>
      <h1 className="text-xl font-bold text-[#1C1C1E] mb-5">Confirm Booking</h1>

      <Card className="p-4 mb-5">
        <p className="text-xs font-semibold text-[#6B7280] tracking-wider uppercase mb-3">Booking Summary</p>
        <InfoRow label="Service" value={service.name} />
        <InfoRow label="Price" value={formatAmount(service.price)} />
        <InfoRow label="Date" value={formatDate(day.date)} />
        <InfoRow label="Time" value={`${slot.start_time} – ${slot.end_time}`} />
      </Card>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <p className="text-xs font-semibold text-[#6B7280] tracking-wider uppercase">Your Details</p>
        <Input
          label="Full Name"
          placeholder="Enter your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
        />
        <Input
          label="Phone Number"
          placeholder="e.g. 0244 000 000"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={errors.phone}
        />
        <Textarea
          label="Notes (optional)"
          placeholder="Any special instructions…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        {errors.submit && <p className="text-sm text-red-500">{errors.submit}</p>}
        <Button size="lg" type="submit" loading={isPending}>
          Confirm Booking
        </Button>
      </form>
    </div>
  )
}

// ── Booking Confirmation ──────────────────────────────────────────────────────

export function BookingConfirmation() {
  const location = useLocation()
  const { booking, service } = location.state as { booking: Booking; service: Service }

  return (
    <div className="max-w-md mx-auto text-center py-8">
      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
        <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h1 className="text-2xl font-bold text-[#1C1C1E] mb-1">Booking Confirmed!</h1>
      <p className="text-[#6B7280] text-sm mb-5">Your booking reference is</p>

      <div className="inline-block bg-[#4A6FA5]/10 rounded-xl px-6 py-3 mb-6">
        <p className="text-2xl font-black text-[#4A6FA5] tracking-widest">{booking.reference}</p>
      </div>

      <Card className="p-4 text-left mb-6">
        <InfoRow label="Service" value={service.name} />
        <InfoRow label="Price" value={formatAmount(service.price)} />
        <InfoRow label="Date" value={formatDate(booking.booking_date)} />
        <InfoRow label="Time" value={`${booking.slot_start_time} – ${booking.slot_end_time}`} />
        <InfoRow label="Name" value={booking.customer_name} />
        <InfoRow label="Phone" value={booking.customer_phone} />
        {booking.notes && <InfoRow label="Notes" value={booking.notes} />}
      </Card>

      <Link to="/"><Button size="lg">Back to Home</Button></Link>
    </div>
  )
}
