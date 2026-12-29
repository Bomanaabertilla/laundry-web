import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useProvider, usePublicServices, usePublicAvailability } from '../../hooks/useData'
import { getProviderCover, getServiceImage } from '../../lib/images'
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
    <div className="max-w-3xl mx-auto">
      {/* Provider info */}
      <div className="mb-7">
        <button
          onClick={() => navigate(-1)}
          className="text-sm font-medium text-teal-700 hover:text-teal-800 mb-4 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <Card className="overflow-hidden">
          <div className="relative h-36 sm:h-44 bg-slate-100 overflow-hidden">
            <img
              src={getProviderCover(provider.id).src}
              alt={`${provider.name} — ${getProviderCover(provider.id).alt}`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-slate-900/10 to-transparent" />
          </div>
          <div className="p-5 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 flex items-center justify-center text-white font-bold text-lg shrink-0 shadow-sm shadow-teal-600/20">
              {provider.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">{provider.name}</h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500 text-xs mt-1.5">
                <span className="inline-flex items-center gap-1">
                  <svg className="w-3.5 h-3.5 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {provider.address}
                </span>
                <span className="inline-flex items-center gap-1">
                  <svg className="w-3.5 h-3.5 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  {provider.phone}
                </span>
              </div>
              {provider.description && <p className="text-slate-600 text-sm mt-2.5">{provider.description}</p>}
            </div>
          </div>
        </Card>
      </div>

      {/* Services */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold text-slate-500 tracking-wider uppercase">Select Service</p>
        {services && services.length > 0 && (
          <span className="text-xs text-slate-400">{services.length} available</span>
        )}
      </div>
      {!services?.length ? (
        <EmptyState icon={<span className="text-3xl">👕</span>} message="No services available." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-7">
          {services.map((s) => {
            const isSelected = selectedService?.id === s.id
            const img = getServiceImage(s.name)
            return (
              <button
                key={s.id}
                onClick={() => setSelectedService(s)}
                className={`group flex flex-col justify-between rounded-2xl border overflow-hidden text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-teal-500 bg-teal-50/40 ring-2 ring-teal-500/20 shadow-sm'
                    : 'border-slate-200/80 bg-white hover:border-teal-300 hover:shadow-sm'
                }`}
              >
                <div className="relative w-full aspect-[16/9] bg-slate-100 overflow-hidden">
                  <img
                    src={img.src}
                    alt={`${s.name} — ${img.alt}`}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className={`absolute top-2.5 right-2.5 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors shadow-xs ${
                    isSelected ? 'border-teal-600 bg-teal-600 text-white' : 'border-white/90 bg-white/85'
                  }`}>
                    {isSelected && (
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                </div>
                <div className="p-4 flex items-center justify-between gap-2 w-full">
                  <span className="text-base font-semibold text-slate-900 leading-snug">{s.name}</span>
                  <span className={`text-sm font-bold tabular-nums shrink-0 px-2.5 py-0.5 rounded-lg ${
                    isSelected
                      ? 'bg-teal-600 text-white'
                      : 'bg-teal-50 text-teal-700 border border-teal-100'
                  }`}>
                    {formatAmount(s.price)}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      )}

      {/* Date picker */}
      <p className="text-xs font-semibold text-slate-500 tracking-wider uppercase mb-3">Select Date</p>
      {!days?.length ? (
        <p className="text-sm text-slate-500 mb-6">No availability published.</p>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2 mb-7">
          {days.map((d) => {
            const date = new Date(d.date + 'T00:00:00')
            const selected = selectedDay?.id === d.id
            const openSlots = d.slots?.filter((slot) => slot.booked_count < slot.capacity).length ?? 0
            return (
              <button
                key={d.id}
                onClick={() => { setSelectedDay(d); setSelectedSlot(null) }}
                className={`flex flex-col items-center min-w-[92px] rounded-2xl border overflow-hidden shrink-0 transition-all cursor-pointer ${
                  selected
                    ? 'border-teal-600 bg-gradient-to-b from-teal-500 to-teal-600 text-white shadow-md shadow-teal-600/20 -translate-y-0.5'
                    : 'border-slate-200/80 bg-white hover:border-teal-300 hover:shadow-sm'
                }`}
              >
                <div className={`w-full py-1.5 text-[11px] font-bold uppercase tracking-wider text-center ${
                  selected ? 'bg-teal-700/30 text-teal-50' : 'bg-slate-50 text-teal-700 border-b border-slate-100'
                }`}>
                  {date.toLocaleDateString('en-GB', { weekday: 'short' })}
                </div>
                <div className="px-4 py-2.5 flex flex-col items-center">
                  <span className={`text-2xl font-bold leading-none tabular-nums ${selected ? 'text-white' : 'text-slate-900'}`}>
                    {date.getDate()}
                  </span>
                  <span className={`text-xs font-medium mt-1 ${selected ? 'text-teal-50' : 'text-slate-500'}`}>
                    {date.toLocaleDateString('en-GB', { month: 'short' })}
                  </span>
                  <span className={`mt-2 inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    selected
                      ? 'bg-white/20 text-white'
                      : openSlots > 0
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-400'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      selected ? 'bg-emerald-300' : openSlots > 0 ? 'bg-emerald-500' : 'bg-slate-400'
                    }`} />
                    {openSlots} {openSlots === 1 ? 'slot' : 'slots'}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      )}

      {/* Time slots */}
      {selectedDay && (
        <>
          <p className="text-xs font-semibold text-slate-500 tracking-wider uppercase mb-3">Select Time Slot</p>
          <div className="flex flex-wrap gap-2.5 mb-7">
            {selectedDay.slots?.map((slot) => {
              const full = slot.booked_count >= slot.capacity
              const selected = selectedSlot?.id === slot.id
              return (
                <button
                  key={slot.id}
                  disabled={full}
                  onClick={() => setSelectedSlot(slot)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm transition-all ${
                    full
                      ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                      : selected
                      ? 'border-teal-600 bg-teal-600 text-white shadow-sm shadow-teal-600/20 cursor-pointer'
                      : 'border-slate-200/80 bg-white hover:border-teal-300 hover:bg-teal-50/30 cursor-pointer'
                  }`}
                >
                  <svg className={`w-4 h-4 shrink-0 ${full ? 'text-slate-300' : selected ? 'text-teal-100' : 'text-teal-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="text-left">
                    <span className="font-semibold block">{slot.start_time} – {slot.end_time}</span>
                    <span className={`text-xs block mt-0.5 ${full ? 'text-slate-400' : selected ? 'text-teal-100' : 'text-emerald-600 font-medium'}`}>
                      {full ? 'Full' : `${slot.capacity - slot.booked_count} spots left`}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </>
      )}

      {/* Booking summary + CTA */}
      {canProceed && (
        <Card className="p-5 mb-5 bg-teal-50/50 border-teal-200/80">
          <p className="text-xs font-semibold text-teal-700 tracking-wider uppercase mb-3">Booking Summary</p>
          <div className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Service</span><span className="font-semibold text-slate-900">{selectedService.name}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Price</span><span className="font-bold text-teal-700">{formatAmount(selectedService.price)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Date</span><span className="font-semibold text-slate-900">{new Date(selectedDay!.date + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Time</span><span className="font-semibold text-slate-900">{selectedSlot!.start_time} – {selectedSlot!.end_time}</span></div>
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
