import React, { useEffect, useState } from 'react'
import * as Accordion from '@radix-ui/react-accordion'
import { motion, useInView } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ArrowRight, CalendarDays, Car as Vehicle, ChevronDown, MapPin, ShieldCheck, Star, WalletCards } from 'lucide-react'
import api from '../services/api'
import Navbar from '../components/layout/Navbar'
import VehicleCard from '../components/vehicle/VehicleCard'
import { useVehicleCategories } from '../hooks/useVehicleCategories'
import { AgentConsoleCard, Button, Card, DarkBand, Section, TrustLogoStrip } from '../components/ui'
import WheelioLogo from '../components/layout/SigFleetLogo'

const cities = ['Bengaluru', 'Mumbai', 'Delhi', 'Pune', 'Chennai', 'Goa', 'Hyderabad', 'Jaipur']
const cityImages = {
  Bengaluru: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=600',
  Mumbai: 'https://images.unsplash.com/photo-1595658658481-d53d3f999875?w=600',
  Delhi: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=600',
  Pune: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=600',
  Chennai: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600',
  Hyderabad: 'https://images.unsplash.com/photo-1545431781-3e1b506e9a37?w=600',
  Jaipur: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=600',
  Goa: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600',
}
const rates = { hatchback: 550, sedan: 750, suv: 1050, luxury: 2500, electric: 850 }

export default function HomePage() {
  const navigate = useNavigate()

  const [city, setCity] = useState('Bengaluru')
  const [pickup, setPickup] = useState('')
  const [dropoff, setDropoff] = useState('')
  const [tab, setTab] = useState('customer')
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)
  const [reviews, setReviews] = useState([])
  const [reviewsLoading, setReviewsLoading] = useState(true)
  const [days, setDays] = useState(15)
  const [category, setCategory] = useState('sedan')
  const { categories } = useVehicleCategories()

  useEffect(() => {
    api.get('/vehicles/', { params: { limit: 8, status: 'approved', is_available: true, sort_by: 'recommended' } }).then((response) => {
      const payload = response.data || response || {}
      setFeatured(Array.isArray(payload.vehicles) ? payload.vehicles : Array.isArray(payload.items) ? payload.items : Array.isArray(payload) ? payload : [])
    }).catch(() => setFeatured([])).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    api.get('/reviews/recent', { params: { limit: 20 } })
      .then((response) => setReviews(response.data?.reviews || []))
      .catch(() => setReviews([]))
      .finally(() => setReviewsLoading(false))
  }, [])

  const [counts, setCounts] = useState({})
  const [countsLoading, setCountsLoading] = useState(true)
  const [countsFailed, setCountsFailed] = useState(false)

  useEffect(() => {
    const fetchCounts = async () => {
      setCountsLoading(true)
      setCountsFailed(false)
      try {
        const response = await api.get('/vehicles/city-counts')
        const raw = response.data || response || {}
        const normalized = {}
        Object.entries(raw).forEach(([key, value]) => {
          if (typeof value === 'number') {
            normalized[key] = value
            normalized[key.toLowerCase()] = value
          }
        })
        setCounts(normalized)
      } catch {
        setCountsFailed(true)
        setCounts({})
      } finally {
        setCountsLoading(false)
      }
    }
    fetchCounts()
  }, [])

  const estimated = Math.round(days * rates[category] * 0.85)

  const search = () => {
    const params = new URLSearchParams()
    params.set('city', city)
    if (pickup) params.set('pickup_date', new Date(pickup).toISOString())
    if (dropoff) params.set('return_date', new Date(dropoff).toISOString())
    navigate(`/vehicles?${params.toString()}`)
  }

  const handleCategoryClick = (catId) => {
    navigate(`/vehicles?category_id=${catId}`)
  }

  const handleViewAllClick = () => {
    navigate(`/vehicles?city=${encodeURIComponent(city)}`)
  }

  const handleCityClick = (cityName) => {
    navigate(`/vehicles?city=${encodeURIComponent(cityName)}`)
  }

  return (
    <main id="main-content" className="bg-white text-[#212121]">
      <Helmet>
        <title>Wheelio - Self-Drive Vehicle Rentals</title>
        <meta name="description" content="Rent self-drive vehicles across 100+ Indian cities. Verified managers, comprehensive insurance, instant booking." />
      </Helmet>
      <Navbar />

      <section className="px-4 pb-section pt-32">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="font-mono-label text-[#003c33]">Wheelio platform</p>
            <h1 className="mt-4 max-w-4xl font-display text-5xl font-medium leading-[0.92] tracking-tight text-[#17171c] md:text-7xl">
              Drive on your own terms.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-[#56565d] md:text-xl">
              Choose from 25,000+ verified vehicles across 100+ cities. No driver, no hassle, no unnecessary chrome.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button onClick={search}>Search Vehicles</Button>
              <Button variant="pill-outline" onClick={() => navigate('/auth/register', { state: { intendedRole: 'vehicle_manager' } })}>
                Become a Manager
              </Button>
            </div>

            <div className="mt-10 grid gap-3 sm:grid-cols-3">
              {[
                ['25,000+', 'Verified cars'],
                ['100+', 'Cities'],
                ['4.8/5', 'Average rating'],
              ].map(([value, label]) => (
                <Card key={label} className="p-4">
                  <p className="font-display text-2xl font-medium text-[#17171c]">{value}</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.24em] text-[#6b6b70]">{label}</p>
                </Card>
              ))}
            </div>

            <div className="mt-10 rounded-[22px] border border-[#d9d9dd] bg-white p-4">
              <div className="grid gap-3 md:grid-cols-[1fr_1fr_1fr_auto]">
                <label className="block">
                  <span className="label">City</span>
                  <div className="relative mt-2">
                    <select
                      value={city}
                      onChange={(event) => setCity(event.target.value)}
                      className="input h-12 appearance-none rounded-sm pr-10"
                    >
                      {cities.map((item) => <option key={item}>{item}</option>)}
                    </select>
                    <MapPin size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#93939f]" />
                  </div>
                </label>
                <label className="block">
                  <span className="label">Pickup Date & Time</span>
                  <div className="relative mt-2">
                    <input
                      type="datetime-local"
                      value={pickup}
                      min={new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString().slice(0, 16)}
                      onChange={(event) => setPickup(event.target.value)}
                      className="input h-12 rounded-sm pr-10"
                    />
                    <CalendarDays size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#93939f]" />
                  </div>
                </label>
                <label className="block">
                  <span className="label">Return Date & Time</span>
                  <div className="relative mt-2">
                    <input
                      type="datetime-local"
                      value={dropoff}
                      min={pickup || new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 16)}
                      onChange={(event) => setDropoff(event.target.value)}
                      className="input h-12 rounded-sm pr-10"
                    />
                    <CalendarDays size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#93939f]" />
                  </div>
                </label>
                <button
                  onClick={search}
                  className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#17171c] px-5 font-medium text-white transition hover:bg-[#0e0e12]"
                >
                  Search Vehicles <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="overflow-hidden rounded-[22px] border border-[#d9d9dd] bg-white">
              <img
                src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1600"
                alt="Self-drive car on an open road"
                loading="eager"
                decoding="async"
                width="1600"
                height="900"
                className="h-80 w-full object-cover"
              />
              <div className="border-t border-[#d9d9dd] p-4">
                <p className="font-mono-label text-[#003c33]">Product console</p>
                <div className="mt-4">
                  <AgentConsoleCard />
                </div>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Card className="p-4">
                <p className="font-mono-label text-[#003c33]">Verified trips</p>
                <p className="mt-3 text-sm leading-6 text-[#56565d]">A calmer rental experience with verified managers and explicit booking states.</p>
              </Card>
              <Card className="p-4">
                <p className="font-mono-label text-[#003c33]">Comprehensive cover</p>
                <p className="mt-3 text-sm leading-6 text-[#56565d]">Insurance options are visible up front, so renters know the liability limits before pickup.</p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <StatsStrip />

      <TrustLogoStrip caption="Trusted by operators shipping with Wheelio" />

      <Section>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { title: 'Search & book', text: 'Find the perfect car in seconds. Filter by city, date, and vehicle type without losing your place.' },
            { title: 'Pickup with confidence', text: 'Meet the manager, complete a quick inspection, and get the keys with less friction.' },
            { title: 'Drive and return', text: 'Go where you want, return on time, and keep the booking flow feeling calm and predictable.' },
          ].map((item) => (
            <Card key={item.title} className="p-6">
              <span className="font-mono-label text-[#003c33]">Capability</span>
              <h2 className="mt-4 font-display text-2xl font-medium text-[#17171c]">{item.title}</h2>
              <p className="mt-3 text-sm leading-7 text-[#56565d]">{item.text}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { slug: 'car', label: 'Cars', emoji: '🚗', desc: 'Hatchbacks, sedans, SUVs' },
            { slug: 'bike', label: 'Bikes', emoji: '🏍️', desc: 'Sport, cruiser, scooter' },
            { slug: 'traveller', label: 'Travellers', emoji: '🚌', desc: 'Vans and mini buses' },
            { slug: 'electric', label: 'Electric', emoji: '⚡', desc: 'Quiet, efficient, modern' },
          ].map(({ slug, label, emoji, desc }) => (
            <button
              key={slug}
              onClick={() => navigate(`/vehicles?vehicle_type=${slug}`)}
              className="group w-full text-left"
            >
              <Card media className="p-5 transition hover:-translate-y-1 hover:border-[#17171c]">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-3xl">{emoji}</span>
                  <ArrowRight size={16} className="mt-1 text-[#17171c]" />
                </div>
                <h3 className="mt-6 font-display text-lg font-medium text-[#17171c]">{label}</h3>
                <p className="mt-2 text-sm leading-6 text-[#6b6b70]">{desc}</p>
              </Card>
            </button>
          ))}
        </div>
      </Section>

      <Section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono-label text-[#003c33]">Curated fleet</p>
            <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-[#17171c] md:text-4xl">Top picks near you</h2>
          </div>
          <button onClick={handleViewAllClick} className="inline-flex items-center gap-2 text-sm font-medium text-[#17171c] underline decoration-[#d9d9dd] decoration-1 underline-offset-4">
            View all vehicles in your city <ArrowRight size={16} />
          </button>
        </div>
        <div className="mt-10 grid auto-rows-fr grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-[22px] border border-[#d9d9dd] bg-[#f2f2ef]" />
            ))
            : featured.slice(0, 8).map((car) => <VehicleCard key={car.id} car={car} />)}
        </div>
      </Section>

      <Section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cities.map((item) => (
            <button
              key={item}
              onClick={() => handleCityClick(item)}
              className="group relative h-56 w-full overflow-hidden rounded-[22px] border border-[#d9d9dd] bg-[#17171c] text-left"
            >
              <img
                src={cityImages[item]}
                alt={`${item} city destination`}
                loading="lazy"
                decoding="async"
                width="600"
                height="400"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=600' }}
              />
              <div className="absolute inset-0 bg-black/35 transition group-hover:bg-black/20" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/70">City guide</p>
                <h3 className="mt-1 font-display text-2xl font-medium">{item}</h3>
                {countsLoading ? (
                  <span className="mt-2 block h-4 w-28 animate-pulse rounded bg-white/35" />
                ) : (
                  <p className="mt-1 font-medium">
                    {countsFailed ? '— cars available' : `${Number(counts[item] || counts[item.toLowerCase()] || 0)} cars available`}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      </Section>

      <Section>
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <p className="font-mono-label text-[#003c33]">Manager earnings</p>
            <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-[#17171c] md:text-4xl">How much can you earn?</h2>
            <p className="mt-4 max-w-xl text-lg leading-8 text-[#56565d]">
              Estimate monthly take-home earnings from sharing your car. The calculator stays lightweight and easy to scan.
            </p>
            <Button className="mt-8" onClick={() => navigate('/auth/register', { state: { intendedRole: 'vehicle_manager' } })}>
              Become a Manager Free
            </Button>
          </div>

          <Card media className="p-6">
            <label className="block">
              <span className="label">Days per month I can share my car: {days}</span>
              <input
                type="range"
                min="5"
                max="25"
                value={days}
                onChange={(event) => setDays(Number(event.target.value))}
                className="mt-4 w-full accent-[#17171c]"
              />
            </label>
            <label className="mt-5 block">
              <span className="label">My car category</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)} className="input mt-2 h-12 rounded-sm">
                {Object.keys(rates).map((item) => <option key={item} value={item}>{item[0].toUpperCase() + item.slice(1)}</option>)}
              </select>
            </label>
            <div className="mt-6 rounded-[22px] bg-[#003c33] p-5 text-white">
              <p className="font-mono-label text-white/70">Estimated monthly earnings</p>
              <p className="mt-1 font-display text-4xl font-medium">₹{estimated.toLocaleString('en-IN')}</p>
              <p className="mt-2 text-sm leading-7 text-white/75">Wheelio keeps the controls tight, so the earnings story stays easy to understand.</p>
            </div>
          </Card>
        </div>
      </Section>

      <DarkBand tone="green" className="px-4 py-section">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="font-mono-label text-white/70">AI moves fast</p>
            <h2 className="mt-4 max-w-3xl font-display text-4xl font-medium leading-[0.95] md:text-6xl">
              Build your fleet story with a calmer product surface.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75">
              Wheelio pairs strong product imagery with more restrained surfaces, so the booking flow feels premium without feeling loud.
            </p>
          </div>
          <div className="w-full max-w-xl">
            <form onSubmit={(event) => event.preventDefault()} className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 p-2">
              <input type="email" placeholder="Email address" className="input min-h-12 border-0 bg-transparent px-5 text-white placeholder:text-white/50 focus:border-transparent focus:ring-0" />
              <button type="submit" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-[#17171c] transition hover:bg-[#f2f2ef]" aria-label="Subscribe">
                <ArrowRight size={18} />
              </button>
            </form>
            <p className="mt-3 text-xs leading-6 text-white/60">
              Product updates, support notes, and release calls to action. No clutter, no overpromising.
            </p>
          </div>
        </div>
      </DarkBand>

      <Section>
        <div className="mx-auto max-w-3xl">
          <p className="font-mono-label text-[#003c33]">Frequently asked questions</p>
          <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-[#17171c] md:text-4xl">Frequently asked questions</h2>
          <Accordion.Root type="single" collapsible className="mt-8 space-y-3">
            {[
              ['How does the booking process work?', 'Search by city and dates, choose a verified car, complete your profile and KYC, then pay securely. The manager confirms the trip and shares pickup instructions.'],
              ['What documents do I need to book a car?', 'You need a verified account, a valid driving license, Aadhaar details, and a phone number reachable during the trip.'],
              ['What happens if I return the car late?', 'Late returns may attract hourly charges and can affect the next customer booking. You can request an extension from your booking screen when available.'],
              ['Can I extend my trip while on the go?', 'Yes. Open the active booking, choose a new return time, and wait for manager approval. Any extra amount is collected before confirmation.'],
              ['Is insurance mandatory?', 'Yes. Every booking includes an insurance selection so customers and managers know the damage-liability limit before pickup.'],
              ['How do managers get paid?', 'Manager earnings are credited after successful trip completion. Managers can request payouts to a verified bank account from the manager dashboard.'],
            ].map(([q, a]) => (
              <Accordion.Item key={q} value={q} className="rounded-[16px] border border-[#d9d9dd] bg-white px-5">
                <Accordion.Trigger className="flex w-full items-center justify-between py-4 text-left font-medium text-[#17171c]">
                  {q}
                  <ChevronDown size={18} />
                </Accordion.Trigger>
                <Accordion.Content className="pb-4 text-sm leading-7 text-[#56565d]">{a}</Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </div>
      </Section>

      <Section>
        <div className="mx-auto max-w-7xl">
          <p className="font-mono-label text-[#003c33]">Real reviews</p>
          <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-[#17171c] md:text-4xl">What our customers say</h2>
          {reviewsLoading ? (
            <div className="mt-10 flex gap-5 overflow-x-auto pb-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-52 w-80 shrink-0 animate-pulse rounded-[22px] border border-[#d9d9dd] bg-[#f2f2ef]" />
              ))}
            </div>
          ) : (
            <div
              className="mt-10 flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
              style={{ scrollbarWidth: 'thin', scrollbarColor: '#17171c #f4f4f5' }}
            >
              {getReviewItems(reviews, reviewsLoading).map((review, i) => (
                <ReviewSlide key={review._id || review.id || i} review={review} />
              ))}
            </div>
          )}
        </div>
      </Section>

      <HomeFooter />
    </main>
  )
}

function StatsStrip() {
  const ref = React.useRef(null)
  const visible = useInView(ref, { once: true, margin: '-80px' })
  return (
    <Section className="relative z-10 -mt-10">
      <div ref={ref} className="mx-auto grid max-w-6xl gap-3 rounded-[22px] border border-[#d9d9dd] bg-white p-5 md:grid-cols-4">
        {[['10M+', 'Trips'], ['25,000+', 'Cars'], ['100+', 'Cities'], ['4.8', 'Avg Rating']].map(([num, label]) => (
          <div key={label} className="text-center">
            <motion.p initial={{ opacity: 0, y: 10 }} animate={visible ? { opacity: 1, y: 0 } : {}} className="font-display text-4xl font-medium text-[#17171c] md:text-5xl">
              {num}
            </motion.p>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.24em] text-[#6b6b70]">{label}</p>
          </div>
        ))}
      </div>
    </Section>
  )
}

function SectionTitle({ eyebrow, title, subtitle, align = 'center' }) {
  return (
    <div className={align === 'center' ? 'text-center' : ''}>
      {eyebrow && <p className="font-mono-label text-[#003c33]">{eyebrow}</p>}
      <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-[#17171c] md:text-4xl">{title}</h2>
      {subtitle && <p className="mx-auto mt-3 max-w-2xl text-lg font-normal leading-relaxed text-[#56565d]">{subtitle}</p>}
    </div>
  )
}

function ReviewSlide({ review }) {
  const name = review.reviewer_name || 'Wheelio user'
  const initials = name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase()
  const body = review.body || ''
  const short = body.length > 180 ? `${body.slice(0, 180)}…` : body
  const carTitle = review.car_snapshot?.title || ''

  return (
    <article className="w-80 shrink-0 snap-start rounded-[22px] border border-[#d9d9dd] bg-white p-6">
      <div>
        <div className="mb-3 flex gap-0.5">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star key={s} size={16} className={s <= review.rating ? 'fill-[#003c33] text-[#003c33]' : 'text-[#d9d9dd]'} />
          ))}
        </div>
        {review.title && <p className="mb-2 font-medium text-[#17171c]">{review.title}</p>}
        <p className="text-sm leading-relaxed text-[#56565d]">"{short}"</p>
      </div>
      <div className="mt-5 flex items-center gap-3 border-t border-[#ecece8] pt-4">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#003c33] text-xs font-semibold text-white">
          {initials}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[#17171c]">{name}</p>
          {carTitle && <p className="truncate text-xs font-mono uppercase tracking-[0.16em] text-[#6b6b70]">{carTitle}</p>}
        </div>
      </div>
    </article>
  )
}

function HomeFooter() {
  return (
    <footer className="border-t border-[#d9d9dd] bg-[#17171c] px-4 pb-8 pt-16 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-8 md:p-10">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <p className="font-mono-label text-[#ffad9b]">AI moves fast</p>
              <h2 className="mt-4 max-w-2xl font-display text-4xl font-medium leading-[0.95] text-white md:text-5xl">
                Keep your fleet brand ready for the next booking.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-white/70">
                Premium product surfaces, clearer booking signals, and calmer operations help customers trust the platform before they ever open the app.
              </p>
            </div>
            <form onSubmit={(event) => event.preventDefault()} className="flex w-full max-w-xl items-center gap-3 rounded-full border border-white/10 bg-white/5 p-2">
              <input type="email" placeholder="Email address" className="input min-h-12 border-0 bg-transparent px-5 text-white placeholder:text-white/45 focus:border-transparent focus:ring-0" />
              <button type="submit" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-[#17171c] transition hover:bg-[#f2f2ef]" aria-label="Subscribe">
                <ArrowRight size={18} />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <WheelioLogo textClassName="text-white" />
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              India's self-drive vehicle rental platform. Verified managers, transparent pricing, and comprehensive insurance across 8+ cities.
            </p>
          </div>
          <div>
            <p className="mb-4 text-xs font-mono uppercase tracking-[0.24em] text-white/50">Quick Links</p>
            <ul className="space-y-3 text-sm text-white/70">
              {[['/', 'Home'], ['/vehicles', 'Browse Vehicles'], ['/how-it-works', 'How It Works'], ['/safety', 'Safety'], ['/insurance', 'Insurance'], ['/about', 'About Us']].map(([href, label]) => (
                <li key={href}><a href={href} className="transition hover:text-white">{label}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-4 text-xs font-mono uppercase tracking-[0.24em] text-white/50">Cities</p>
            <ul className="space-y-3 text-sm text-white/70">
              {['Bengaluru', 'Mumbai', 'Delhi', 'Chennai', 'Pune', 'Hyderabad', 'Goa', 'Jaipur'].map((c) => (
                <li key={c}><a href={`/vehicles?city=${c}`} className="transition hover:text-white">{c}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-4 text-xs font-mono uppercase tracking-[0.24em] text-white/50">Support & Legal</p>
            <ul className="space-y-3 text-sm text-white/70">
              {[['/contact', 'Contact Support'], ['/terms', 'Terms of Service'], ['/privacy', 'Privacy Policy'], ['/refund-policy', 'Refund Policy']].map(([href, label]) => (
                <li key={href}><a href={href} className="transition hover:text-white">{label}</a></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
          <p className="text-sm text-white/55">© {new Date().getFullYear()} Wheelio. All rights reserved.</p>
          <div className="flex gap-5 text-sm text-white/55">
            <a href="/terms" className="transition hover:text-white">Terms</a>
            <a href="/privacy" className="transition hover:text-white">Privacy</a>
            <a href="/refund-policy" className="transition hover:text-white">Refunds</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

function FAQ() {
  return null
}

function getReviewItems(reviews, loading) {
  if (reviews.length > 0) return reviews
  if (loading) return []
  return [
    { id: 'f1', reviewer_name: 'Radhika M.', rating: 5, title: 'Amazing experience!', body: 'Booked a Creta for our Coorg trip - manager was amazing and car was spotless. Will definitely book again.', created_at: null },
    { id: 'f2', reviewer_name: 'Aryan K.', rating: 5, title: 'Way better than cabs', body: 'Easy booking, clean car, smooth pickup. Way better than cabs for road trips! Highly recommend Wheelio.', created_at: null },
    { id: 'f3', reviewer_name: 'Priya S.', rating: 5, title: 'Perfect for Leh trip', body: 'The Thar we rented for Leh was perfect. Great condition, manager was very helpful throughout the journey.', created_at: null },
    { id: 'f4', reviewer_name: 'Karthik R.', rating: 4, title: 'Smooth and reliable', body: 'Booked a sedan for a weekend drive. Everything was smooth - pickup, drive, and return. Great platform.', created_at: null },
    { id: 'f5', reviewer_name: 'Sneha T.', rating: 5, title: 'Best rental platform', body: 'Used Wheelio for the first time and I am impressed. Clean car, transparent pricing, and quick support.', created_at: null },
  ]
}

const customerSteps = [
  { title: 'Search & Book', text: 'Find the perfect car in seconds. Filter by city, date, and type.' },
  { title: 'Pick Up Your Vehicle', text: 'Meet your manager, complete a quick inspection, and get the keys.' },
  { title: 'Drive & Return', text: "Drive anywhere you want, return on time, and you're done." },
]
const managerSteps = [
  { title: 'Become a Manager Free', text: 'Add your car in 10 minutes. No subscription fees ever.' },
  { title: 'Get Bookings', text: 'Customers find your car, book, and pay. You approve each trip.' },
  { title: 'Earn Weekly', text: 'Earn ₹15,000–₹40,000/month. Instant payouts after each trip.' },
]
const trust = [
  { icon: ShieldCheck, title: 'KYC Verified Customers', text: 'Every customer is identity-verified before booking.' },
  { icon: ShieldCheck, title: 'Comprehensive Insurance', text: 'Choose from Basic, Standard, or Platinum coverage.' },
  { icon: Star, title: '24/7 Support', text: 'Round-the-clock assistance for customers and managers.' },
  { icon: WalletCards, title: 'Secure Payments', text: 'Your money is safe with our simulated escrow system.' },
]
