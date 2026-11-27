import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useProvider, usePublicServices, usePublicAvailability } from '../../hooks/useData'
import { formatAmount } from '../../lib/utils'
import { Card, Button, Spinner, EmptyState } from '../../components/ui'
import type { Service, AvailabilityDay, TimeSlot } from '../../types'

export default function ProviderDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: provider, isLoading: loadingProvider } = useProvider(id!)
  const { data: services, isLoading: loadingServices } = usePublicServices(id!)
  const { data: days, isLoading: loadingDays } = usePublicAvailability(id!)

  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [selectedDay, setSelectedDay] = useState<AvailabilityDay | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null)

  if (loadingProvider || loadingServices || loadingDays) return <Spinner />
  if (!provider) return <p className="text-[#6B7280]">Provider not found.</p>

  const canProceed = selectedService && selectedDay && selectedSlot

  return (
    <div className="max-w-2xl">
      {/* Provider info */}
      <div className="mb-6">
        <button onClick={() => navigate(-1)} className="text-sm text-[#4A6FA5] hover:underline mb-3 flex items-center gap-1">
          ← Back
        </button>
        <h1 className="text-xl font-bold text-[#1C1C1E]">{provider.name}</h1>
        <p className="text-[#6B7280] text-sm mt-0.5">{provider.address} · {provider.phone}</p>
        {provider.description && <p className="text-[#6B7280] text-sm mt-2">{provider.description}</p>}
      </div>

      {/* Services */}
      <p className="text-xs font-semibold text-[#6B7280] tracking-wider uppercase mb-3">Select Service</p>
      {!services?.length ? (
        <EmptyState icon={<span className="text-3xl">👕</span>} message="No services available." />
      ) : (
        <div className="flex flex-col gap-2 mb-6">
          {services.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedService(s)}
              className={`flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all ${
                selectedService?.id === s.id
                  ? 'border-[#4A6FA5] bg-[#4A6FA5]/5'
                  : 'border-[#E5E7EB] bg-white hover:border-[#4A6FA5]/50'
              }`}
            >
              <span className="text-sm font-medium text-[#1C1C1E]">{s.name}</span>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-[#4A6FA5]">{formatAmount(s.price)}</span>
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                  selectedService?.id === s.id ? 'border-[#4A6FA5]' : 'border-[#D1D5DB]'
                }`}>
                  {selectedService?.id === s.id && <div className="w-2 h-2 rounded-full bg-[#4A6FA5]" />}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Date picker */}
      <p className="text-xs font-semibold text-[#6B7280] tracking-wider uppercase mb-3">Select Date</p>
      {!days?.length ? (
        <p className="text-sm text-[#6B7280] mb-6">No availability published.</p>
      ) : (
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
          {days.map((d) => {
            const date = new Date(d.date + 'T00:00:00')
            const selected = selectedDay?.id === d.id
            return (
              <button
                key={d.id}
                onClick={() => { setSelectedDay(d); setSelectedSlot(null) }}
                className={`flex flex-col items-center px-4 py-3 rounded-xl border shrink-0 transition-all ${
                  selected
                    ? 'border-[#4A6FA5] bg-[#4A6FA5] text-white'
                    : 'border-[#E5E7EB] bg-white hover:border-[#4A6FA5]/50'
                }`}
              >
                <span className={`text-xs ${selected ? 'text-white/80' : 'text-[#6B7280]'}`}>
                  {date.toLocaleDateString('en-GB', { weekday: 'short' })}
                </span>
                <span className={`text-xl font-bold ${selected ? 'text-white' : 'text-[#1C1C1E]'}`}>
                  {date.getDate()}
                </span>
                <span className={`text-xs ${selected ? 'text-white/80' : 'text-[#6B7280]'}`}>
                  {date.toLocaleDateString('en-GB', { month: 'short' })}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {/* Time slots */}
      {selectedDay && (
        <>
          <p className="text-xs font-semibold text-[#6B7280] tracking-wider uppercase mb-3">Select Time Slot</p>
          <div className="flex flex-wrap gap-2 mb-6">
            {selectedDay.slots?.map((slot) => {
              const full = slot.booked_count >= slot.capacity
              const selected = selectedSlot?.id === slot.id
              return (
                <button
                  key={slot.id}
                  disabled={full}
                  onClick={() => setSelectedSlot(slot)}
                  className={`flex flex-col items-center px-4 py-2.5 rounded-xl border text-sm transition-all ${
                    full
                      ? 'border-[#E5E7EB] bg-[#F8F9FA] text-[#9CA3AF] cursor-not-allowed'
                      : selected
                      ? 'border-[#4A6FA5] bg-[#4A6FA5] text-white'
                      : 'border-[#E5E7EB] bg-white hover:border-[#4A6FA5]/50'
                  }`}
                >
                  <span className="font-semibold">{slot.start_time} – {slot.end_time}</span>
                  <span className={`text-xs mt-0.5 ${full ? 'text-[#9CA3AF]' : selected ? 'text-white/80' : 'text-[#6B7280]'}`}>
                    {full ? 'Full' : `${slot.capacity - slot.booked_count} left`}
                  </span>
                </button>
              )
            })}
          </div>
        </>
      )}

      {/* Booking summary + CTA */}
      {canProceed && (
        <Card className="p-4 mb-4 bg-[#4A6FA5]/5 border-[#4A6FA5]/20">
          <p className="text-xs font-semibold text-[#4A6FA5] mb-2">BOOKING SUMMARY</p>
          <div className="flex flex-col gap-1 text-sm">
            <div className="flex justify-between"><span className="text-[#6B7280]">Service</span><span className="font-medium">{selectedService.name}</span></div>
            <div className="flex justify-between"><span className="text-[#6B7280]">Price</span><span className="font-medium">{formatAmount(selectedService.price)}</span></div>
            <div className="flex justify-between"><span className="text-[#6B7280]">Date</span><span className="font-medium">{new Date(selectedDay!.date + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</span></div>
            <div className="flex justify-between"><span className="text-[#6B7280]">Time</span><span className="font-medium">{selectedSlot!.start_time} – {selectedSlot!.end_time}</span></div>
          </div>
        </Card>
      )}

      <Button
        size="lg"
        disabled={!canProceed}
        onClick={() =>
          navigate('/book', {
            state: {
              providerId: id,
              service: selectedService,
              day: selectedDay,
              slot: selectedSlot,
            },
          })
        }
      >
        Continue to Book
      </Button>
    </div>
  )
}
