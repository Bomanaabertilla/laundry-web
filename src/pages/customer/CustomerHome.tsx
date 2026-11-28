import { Link } from 'react-router-dom'
import { useProviders } from '../../hooks/useData'
import { Card, EmptyState, Spinner } from '../../components/ui'

export default function CustomerHome() {
  const { data: providers, isLoading } = useProviders()

  if (isLoading) return <Spinner />

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Laundry Services</h1>
        <p className="text-slate-500 text-sm mt-1">Find and book a laundry provider near you.</p>
      </div>

      {!providers?.length ? (
        <EmptyState
          icon={<svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7h18M3 12h18M3 17h18" /></svg>}
          message="No laundry providers available yet."
        />
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2">
          {providers.map((p) => (
            <Link key={p.id} to={`/provider/${p.id}`} className="group">
              <Card className="p-4 hover:border-teal-300 hover:shadow-sm transition-all cursor-pointer">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 border border-teal-100 flex items-center justify-center shrink-0 font-bold text-sm group-hover:bg-teal-600 group-hover:text-white group-hover:border-teal-600 transition-colors">
                    {p.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 text-sm">{p.name}</p>
                    <p className="text-slate-500 text-xs mt-0.5 truncate flex items-center gap-1">
                      <svg className="w-3.5 h-3.5 text-teal-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {p.address}
                    </p>
                    {p.description && (
                      <p className="text-slate-500 text-xs mt-1.5 line-clamp-2">{p.description}</p>
                    )}
                  </div>
                  <svg className="w-4 h-4 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
