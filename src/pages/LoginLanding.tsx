import { Link } from 'react-router-dom'
import { LAUNDRY_IMAGES } from '../lib/images'

const services = [
  {
    title: 'Washing & Folding',
    description: 'Gentle machine washes with fabric-safe detergents, neatly folded and ready to wear.',
    image: LAUNDRY_IMAGES.washFold,
  },
  {
    title: 'Dry Cleaning',
    description: 'Specialized care for suits, delicate fabrics, and formal wear with spotless finishes.',
    image: LAUNDRY_IMAGES.dryCleaning,
  },
  {
    title: 'Steam Ironing',
    description: 'Crisp, wrinkle-free steam pressing for dress shirts, trousers, and everyday garments.',
    image: LAUNDRY_IMAGES.ironing,
  },
  {
    title: 'Pickup & Delivery',
    description: 'Schedule convenient door-to-door pickup and return times that fit your week.',
    image: LAUNDRY_IMAGES.delivery,
  },
]

const steps = [
  {
    num: '01',
    title: 'Book a Slot',
    description: 'Choose a local provider, select your service, and pick a convenient time.',
    image: LAUNDRY_IMAGES.delivery,
  },
  {
    num: '02',
    title: 'Wash & Care',
    description: 'Your garments are sorted and cleaned in modern, spotless machines.',
    image: LAUNDRY_IMAGES.heroFacility,
  },
  {
    num: '03',
    title: 'Iron & Fold',
    description: 'Every piece is professionally pressed, inspected, and neatly folded.',
    image: LAUNDRY_IMAGES.ironing,
  },
  {
    num: '04',
    title: 'Fresh Return',
    description: 'Pick up or receive crisp, fresh-smelling clothes right on schedule.',
    image: LAUNDRY_IMAGES.washFold,
  },
]

const reasons = [
  {
    title: 'Effortless Convenience',
    description: 'Online booking, real-time status updates, and flexible time slots.',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    title: 'Spotless Quality',
    description: 'Modern equipment and fabric-safe care for bright, lasting results.',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
      </svg>
    ),
  },
  {
    title: 'Trusted Reliability',
    description: 'Clear notifications at every stage—from confirmation to ready.',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
  {
    title: 'Transparent Pricing',
    description: 'Upfront service rates with simple, secure Paystack checkout.',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
  },
]

const testimonials = [
  {
    quote: 'My shirts come back crisp and neatly folded every single week. Booking takes less than a minute.',
    name: 'Ama Mensah',
    role: 'Regular Customer',
    initials: 'AM',
  },
  {
    quote: 'The live status updates are so helpful—I always know the exact moment my laundry is ready.',
    name: 'Kwame Boateng',
    role: 'Customer',
    initials: 'KB',
  },
  {
    quote: 'Managing bookings, daily schedules, and customer orders in one place transformed our laundry shop.',
    name: 'Naa Adjei',
    role: 'Laundry Owner',
    initials: 'NA',
  },
]

export default function LoginLanding() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Subtle Top Header */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-sky-600 flex items-center justify-center text-white shadow-sm shadow-teal-600/20">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <span className="font-bold text-slate-900 tracking-tight text-sm sm:text-base">Laundry Services</span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#services" className="hover:text-teal-700 transition-colors">Services</a>
            <a href="#how-it-works" className="hover:text-teal-700 transition-colors">How It Works</a>
            <a href="#about" className="hover:text-teal-700 transition-colors">About</a>
            <a href="#why-us" className="hover:text-teal-700 transition-colors">Why Us</a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/customer/login"
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-teal-700 hover:bg-teal-50 transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/owner/register"
              className="hidden sm:inline-flex px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-teal-600 text-white hover:bg-teal-700 shadow-xs transition-colors"
            >
              List Your Laundry
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-14 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left: Heading + Existing Role Entry Cards */}
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-100 text-teal-700 text-xs font-semibold mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                Fresh, reliable laundry care
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-[1.15]">
                Welcome to <span className="text-teal-700">Laundry Services</span>
              </h1>
              <p className="text-slate-600 text-sm sm:text-base mt-3 leading-relaxed">
                Book trusted local laundry providers, track every wash in real time, and enjoy crisp, freshly folded garments—how would you like to continue?
              </p>

              <div className="flex flex-col gap-3 mt-6">
                <Link
                  to="/customer/login"
                  className="group flex items-center gap-4 bg-white border border-slate-200/80 rounded-2xl p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-teal-300 hover:shadow-sm transition-all"
                >
                  <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 border border-teal-100 flex items-center justify-center shrink-0 group-hover:bg-teal-600 group-hover:text-white group-hover:border-teal-600 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-900">I&apos;m a Customer</p>
                    <p className="text-xs text-slate-500 mt-0.5">Browse providers and book laundry services</p>
                  </div>
                  <svg className="w-4 h-4 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all ml-auto shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>

                <Link
                  to="/owner/login"
                  className="group flex items-center gap-4 bg-white border border-slate-200/80 rounded-2xl p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-sky-300 hover:shadow-sm transition-all"
                >
                  <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-700 border border-sky-100 flex items-center justify-center shrink-0 group-hover:bg-sky-600 group-hover:text-white group-hover:border-sky-600 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 9l1.5-5h15L21 9M3 9h18M4 9v10a1 1 0 001 1h14a1 1 0 001-1V9M9 20v-6h6v6" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-900">I&apos;m an Owner</p>
                    <p className="text-xs text-slate-500 mt-0.5">Manage your laundry business</p>
                  </div>
                  <svg className="w-4 h-4 text-slate-400 group-hover:text-sky-600 group-hover:translate-x-0.5 transition-all ml-auto shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>

              <p className="text-sm text-slate-500 mt-5">
                New owner?{' '}
                <Link to="/owner/register" className="text-teal-600 font-semibold hover:text-teal-700 hover:underline">
                  Register your business
                </Link>
              </p>
            </div>

            {/* Right: Hero Facility Image */}
            <div className="lg:col-span-7">
              <div className="relative rounded-3xl overflow-hidden shadow-xl shadow-slate-900/10 border border-white/80 aspect-[4/3] sm:aspect-[16/10] lg:aspect-[5/4]">
                <img
                  src={LAUNDRY_IMAGES.heroFacility.src}
                  alt={LAUNDRY_IMAGES.heroFacility.alt}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/45 via-slate-900/5 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 flex flex-wrap items-end justify-between gap-3">
                  <div className="bg-white/92 backdrop-blur-md border border-white rounded-2xl px-4 py-2.5 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">Modern Care</p>
                    <p className="text-xs sm:text-sm font-semibold text-slate-900">Spotless machines &amp; gentle fabric handling</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Our Services */}
        <section id="services" className="bg-white border-y border-slate-200/70 py-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-xl mb-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Our Services</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                Complete garment care, tailored to you
              </h2>
              <p className="text-sm text-slate-500 mt-2">
                From everyday loads to delicate dry cleaning, every order is handled with bright, fresh results.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {services.map((service) => (
                <div
                  key={service.title}
                  className="group bg-[#F8FAFC] rounded-2xl border border-slate-200/80 overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.03)] hover:border-teal-300 hover:shadow-md transition-all flex flex-col"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                    <img
                      src={service.image.src}
                      alt={service.image.alt}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="text-sm font-semibold text-slate-900">{service.title}</h3>
                    <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{service.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">How It Works</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
              Fresh laundry in four simple steps
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((step) => (
              <div
                key={step.num}
                className="group bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] hover:border-teal-200 hover:shadow-sm transition-all"
              >
                <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 mb-3.5">
                  <img
                    src={step.image.src}
                    alt={step.image.alt}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-lg bg-white/95 text-teal-700 text-xs font-bold shadow-xs">
                    {step.num}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900">{step.title}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* About Us */}
        <section id="about" className="bg-white border-y border-slate-200/70 py-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden shadow-lg shadow-slate-900/5 border border-slate-100 aspect-[4/3]">
                <img
                  src={LAUNDRY_IMAGES.aboutAttendant.src}
                  alt={LAUNDRY_IMAGES.aboutAttendant.alt}
                  loading="lazy"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">About Us</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                Clean, modern care you can count on
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
                We connect households and busy professionals with trusted local laundry facilities committed to spotless hygiene, gentle garment care, and punctual service. Every order is tracked from drop-off to final fold so you always have peace of mind.
              </p>
              <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100">
                <div>
                  <p className="text-lg sm:text-xl font-bold text-teal-700">100%</p>
                  <p className="text-xs text-slate-500 mt-0.5">Fabric-safe care</p>
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-bold text-sky-700">Live</p>
                  <p className="text-xs text-slate-500 mt-0.5">Order tracking</p>
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-bold text-emerald-700">Fast</p>
                  <p className="text-xs text-slate-500 mt-0.5">Turnaround times</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section id="why-us" className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <div className="max-w-xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Why Choose Us</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
              Designed for freshness and peace of mind
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {reasons.map((item) => (
              <div
                key={item.title}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
              >
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 border border-teal-100 flex items-center justify-center mb-3.5">
                  {item.icon}
                </div>
                <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonials */}
        <section className="bg-white border-y border-slate-200/70 py-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-xl mx-auto mb-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Testimonials</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                Trusted by customers &amp; laundry owners
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {testimonials.map((t) => (
                <div
                  key={t.name}
                  className="bg-[#F8FAFC] rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex gap-0.5 text-amber-400 mb-3" aria-label="5 out of 5 stars">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg key={star} className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                  </div>
                  <div className="flex items-center gap-3 pt-3 border-t border-slate-200/70">
                    <div className="w-9 h-9 rounded-full bg-teal-100 text-teal-800 text-xs font-bold flex items-center justify-center shrink-0">
                      {t.initials}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                      <p className="text-xs text-slate-500">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Minimal Contact / Ready to Book CTA */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <div className="rounded-3xl bg-gradient-to-br from-teal-600 to-sky-700 p-8 sm:p-10 text-white shadow-lg shadow-teal-700/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Ready for fresher, hassle-free laundry?</h2>
              <p className="text-teal-50 text-sm sm:text-base mt-2">
                Sign in to book your next wash or register your laundry business to start accepting orders today.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/customer/login"
                className="px-5 py-3 rounded-xl bg-white text-teal-800 text-sm font-semibold hover:bg-teal-50 transition-colors shadow-sm"
              >
                Book a Service
              </Link>
              <Link
                to="/owner/register"
                className="px-5 py-3 rounded-xl bg-teal-700/60 text-white border border-white/25 text-sm font-semibold hover:bg-teal-700/80 transition-colors"
              >
                Register Business
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/70 bg-white py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p className="font-medium text-slate-700">Laundry Services</p>
          <p>Clean, modern laundry booking &amp; management platform.</p>
        </div>
      </footer>
    </div>
  )
}
