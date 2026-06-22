import React, { memo, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Armchair, Fuel, Heart, MapPin, Music, Snowflake, Star, Zap } from 'lucide-react'
import api from '../../services/api'
import { useAuthStore } from '../../context/AuthContext'
import { formatMoney } from '../../utils/searchData'
import { isLocallySaved, removeLocalWishlistCar, saveLocalWishlistCar } from '../../utils/wishlist'

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80'
const CATEGORY_STYLES = {
  suv: 'border-hairline bg-soft-stone text-ink',
  luxury: 'border-hairline bg-white text-primary',
  electric: 'border-hairline bg-pale-green text-deep-green',
}

function titleCase(value) {
  return String(value || '').replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function VehicleCard({ car, viewMode = 'grid', onRemoved, datesSelected = false }) {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [saved, setSaved] = useState(Boolean(car.is_saved || isLocallySaved(car.id)))
  const image = car.primary_image_url || car.images?.[0]?.image_url || FALLBACK_IMAGE
  const featureLabels = useMemo(() => (car.features || []).map(titleCase), [car.features])

  useEffect(() => {
    setSaved(Boolean(car.is_saved || isLocallySaved(car.id)))
  }, [car])

  async function toggleWishlist(event) {
    event.preventDefault()
    event.stopPropagation()
    const next = !saved
    setSaved(next)
    try {
      if (user) {
        if (next) await api.post('/wishlist/', { vehicle_id: car.id })
        else await api.delete(`/wishlist/${car.id}`)
      } else if (next) {
        saveLocalWishlistCar(car)
      } else {
        removeLocalWishlistCar(car.id)
      }
      if (!next && onRemoved) onRemoved(car.id)
    } catch {
      setSaved(!next)
    }
  }

  function rentNow(event) {
    event.preventDefault()
    event.stopPropagation()
    // Always go to vehicle detail page — the booking widget there handles the full flow.
    // Never skip to /booking/confirm directly from the card.
    navigate(`/vehicles/${car.id}`)
  }

  if (viewMode === 'list') {
    return (
      <article className="group overflow-hidden rounded-[22px] border border-hairline bg-white transition hover:-translate-y-0.5">
        <Link to={`/vehicles/${car.id}`} className="grid gap-4 p-3 sm:grid-cols-[200px_1fr_auto]">
            <div className="relative h-48 overflow-hidden rounded-[16px] bg-soft-stone sm:h-full">
              <img src={image} alt={`${car.title} rental vehicle in ${car.location_city}`} loading="lazy" decoding="async" width="400" height="260" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              <CategoryBadge category={car.category} label={car.category_name} />
              <AvailabilityBadge available={car.is_available} />
              {datesSelected && car.date_conflicts && <DateConflictOverlay />}
            </div>
          <div className="min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-medium text-ink">{car.title} <span className="text-muted">{car.year}</span></h3>
                <p className="mt-1 text-sm font-medium text-body-muted">{car.make} · {car.vehicle_type_name || titleCase(car.vehicle_type || car.category || 'Vehicle')}</p>
                <p className="mt-1 flex items-center gap-1 text-sm text-body-muted"><MapPin size={15} /> {car.location_area || 'Central'}, {car.location_city}</p>
              </div>
              <button onClick={toggleWishlist} className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border bg-white ${saved ? 'border-primary text-primary' : 'border-hairline text-body-muted'}`} aria-label="Toggle wishlist">
                <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
              </button>
            </div>
            <RatingLine car={car} />
            <p className="mt-3 line-clamp-2 text-sm leading-6 text-body-muted">{car.description || 'A clean, city-ready vehicle with flexible pickup and manager-managed availability.'}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {featureLabels.concat([titleCase(car.transmission), `${car.seats} Seats`, titleCase(car.fuel_type)]).slice(0, 9).map((feature) => (
                <span key={feature} className="rounded-full border border-hairline bg-white px-3 py-1 text-xs font-mono text-body-muted">{feature}</span>
              ))}
            </div>
          </div>
          <div className="flex flex-row items-center justify-between gap-4 border-t border-border-light pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
            <div className="text-right">
              <p className="font-display text-2xl font-medium text-ink">₹{formatMoney(car.price_per_day)}</p>
              <p className="text-xs text-muted">per day</p>
            </div>
            <button type="button" onClick={rentNow} className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-ink group-hover:bg-ink group-hover:text-white">Rent Now</button>
          </div>
        </Link>
      </article>
    )
  }

  return (
    <article className="group flex h-full min-h-[430px] overflow-hidden rounded-[22px] border border-hairline bg-white transition hover:-translate-y-1">
      <Link to={`/vehicles/${car.id}`} className="flex h-full w-full flex-col">
        <div className="relative aspect-video overflow-hidden bg-soft-stone">
          <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-soft-stone via-[#f4f1eb] to-soft-stone" />
          <img src={image} alt={`${car.title} rental vehicle in ${car.location_city}`} loading="lazy" decoding="async" width="480" height="270" className="relative h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          <CategoryBadge category={car.category} label={car.category_name} />
          <AvailabilityBadge available={car.is_available} />
          {datesSelected && car.date_conflicts && <DateConflictOverlay />}
          <button onClick={toggleWishlist} className={`absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full border border-hairline bg-white/95 ${saved ? 'text-primary' : 'text-body-muted'}`} aria-label="Toggle wishlist">
            <Heart size={19} fill={saved ? 'currentColor' : 'none'} />
          </button>
        </div>
        <div className="flex flex-1 flex-col p-4">
          <div className="grid grid-cols-2 gap-2 text-sm text-body-muted sm:grid-cols-4">
            <span className="flex items-center gap-1"><Snowflake size={15} /> AC</span>
            <span>{titleCase(car.transmission)}</span>
            <span className="flex items-center gap-1"><Armchair size={15} /> {car.seats}</span>
            <span className="flex items-center gap-1">{car.fuel_type === 'electric' ? <Zap size={15} /> : <Fuel size={15} />} {titleCase(car.fuel_type)}</span>
          </div>
          <h3 className="mt-3 line-clamp-2 min-h-[3.5rem] font-display text-lg font-medium leading-7 text-ink">{car.title} <span className="text-muted">{car.year}</span></h3>
          <p className="mt-1 text-sm font-medium text-body-muted">{car.make} · {car.vehicle_type_name || titleCase(car.vehicle_type || car.category || 'Vehicle')}</p>
          <p className="mt-1 flex items-center gap-1 text-sm text-body-muted"><MapPin size={15} /> {car.location_area || 'Central'}, {car.location_city}</p>
          <RatingLine car={car} />
          <div className="mt-auto flex items-center justify-between gap-3 pt-4">
            <div>
              <p className="font-display text-2xl font-medium text-ink">₹{formatMoney(car.price_per_day)}<span className="text-sm font-medium text-muted">/day</span></p>
            </div>
            <button type="button" onClick={rentNow} className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-ink group-hover:bg-ink group-hover:text-white">Rent Now</button>
          </div>
        </div>
      </Link>
    </article>
  )
}

export default memo(VehicleCard, (prev, next) => (
  prev.car.id === next.car.id
  && prev.viewMode === next.viewMode
  && Boolean(prev.car.is_saved) === Boolean(next.car.is_saved)
  && Boolean(prev.car.is_available) === Boolean(next.car.is_available)
  && Boolean(prev.datesSelected) === Boolean(next.datesSelected)
  && Boolean(prev.car.date_conflicts) === Boolean(next.car.date_conflicts)
))

function CategoryBadge({ category, label }) {
  return (
    <span className={`absolute left-3 top-3 rounded-full border px-3 py-1 text-xs font-mono ${CATEGORY_STYLES[category] || 'border-hairline bg-white text-ink'}`}>
      {label || titleCase(category || 'Vehicle')}
    </span>
  )
}

function RatingLine({ car }) {
  const trips = Number(car.total_trips || 0)
  return (
    <p className="mt-2 flex items-center gap-1 text-sm font-bold text-ink">
      {trips ? (
        <>
          <Star size={15} className="fill-primary text-primary" /> {Number(car.average_rating || 0).toFixed(1)} · {trips} trips
        </>
      ) : (
        <span className="rounded-full border border-hairline px-2 py-0.5 text-xs font-mono text-deep-green">New</span>
      )}
      {(car.features || []).includes('music') && <Music size={15} className="ml-1 text-muted" />}
    </p>
  )
}

function AvailabilityBadge({ available }) {
  return (
    <span className={`absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-mono ${available ? 'border-hairline bg-white text-deep-green' : 'border-hairline bg-white text-error'}`}>
      <span className={`h-2 w-2 rounded-full ${available ? 'bg-deep-green' : 'bg-error'}`} />
      {available ? 'Available Now' : 'Not Available'}
    </span>
  )
}

function DateConflictOverlay() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-black/55 text-center">
      <span className="rounded-md bg-white px-4 py-2 text-sm font-medium text-error">Not available for selected dates</span>
    </div>
  )
}
