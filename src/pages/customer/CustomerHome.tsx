import { Link } from 'react-router-dom'
import { useProviders } from '../../hooks/useData'
import { Card, EmptyState, Spinner } from '../../components/ui'

export default function CustomerHome() {
  const { data: providers, isLoading } = useProviders()

  if (isLoading) return <Spinner />

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1C1C1E]">Laundry Services</h1>
        <p className="text-[#6B7280] text-sm mt-1">Find and book a laundry provider near you.</p>
      </div>

      {!providers?.length ? (
        <EmptyState
          icon={<svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7h18M3 12h18M3 17h18" /></svg>}
          message="No laundry providers available yet."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {providers.map((p) => (
            <Link key={p.id} to={`/provider/${p.id}`}>
              <Card className="p-4 hover:border-[#4A6FA5] transition-colors cursor-pointer">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#4A6FA5]/10 flex items-center justify-center shrink-0 text-lg">
                    👕
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[#1C1C1E] text-sm">{p.name}</p>
                    <p className="text-[#6B7280] text-xs mt-0.5 truncate">{p.address}</p>
                    {p.description && (
                      <p className="text-[#6B7280] text-xs mt-1 line-clamp-2">{p.description}</p>
                    )}
                  </div>
                  <svg className="w-4 h-4 text-[#9CA3AF] shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
