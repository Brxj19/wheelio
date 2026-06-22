import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Car as Vehicle, Eye, IndianRupee, Loader2, Pencil, Power, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../services/api'

export default function ManagerVehiclesPage() {
  const [vehicles, setCars] = useState([])
  const [filter, setFilter] = useState('all')
  const [isLoading, setLoading] = useState(true)

  async function loadCars() {
    setLoading(true)
    try {
      const response = await api.get('/vehicles/manager/my-vehicles')
      // Safely extract vehicles array from any response shape
      const cars = response.data?.vehicles ?? response.data?.items ?? (Array.isArray(response.data) ? response.data : [])
      setCars(Array.isArray(cars) ? cars : [])
    } catch (err) {
      // Only show error toast on actual network/server failure
      const msg = err.response?.data?.detail || err.message || 'Unable to load vehicles.'
      toast.error(msg)
      setCars([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCars()
  }, [])

  const filtered = useMemo(() => vehicles.filter((car) => {
    if (filter === 'active') return car.is_available && car.is_approved
    if (filter === 'pending') return !car.is_approved
    if (filter === 'inactive') return !car.is_available
    return true
  }), [vehicles, filter])

  const stats = {
    total: vehicles.length,
    active: vehicles.filter((car) => car.is_available && car.is_approved).length,
    pending: vehicles.filter((car) => !car.is_approved).length,
    earnings: vehicles.reduce((sum, car) => sum + Number(car.total_earnings || 0), 0),
  }

  async function toggle(carId) {
    try {
      const response = await api.patch(`/vehicles/manager/${carId}/toggle-availability`)
      setCars((current) => current.map((car) => car.id === carId ? { ...car, is_available: response.data.is_available } : car))
      toast.success(response.data.is_available ? 'Vehicle marked available' : 'Vehicle marked unavailable')
    } catch (err) {
      toast.error(err.message || 'Failed to update availability')
    }
  }

  async function remove(carId) {
    if (!window.confirm('Remove this vehicle from availability?')) return
    try {
      await api.delete(`/vehicles/${carId}`)
      setCars((current) => current.map((car) => car.id === carId ? { ...car, is_available: false } : car))
      toast.success('Vehicle removed from availability')
    } catch (err) {
      toast.error(err.message || 'Failed to remove vehicle')
    }
  }

  return (
    <main className="min-h-screen bg-white px-4 py-8">
      <section className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono-label text-deep-green">Manager garage</p>
            <h1 className="font-display text-3xl font-black text-primary">My Vehicles</h1>
          </div>
          <Link to="/manager/vehicles/add" className="rounded-full bg-primary px-5 py-3 font-bold text-white">Add Vehicle</Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Vehicle} label="Total Vehicles" value={stats.total} />
          <StatCard icon={Power} label="Active" value={stats.active} />
          <StatCard icon={Eye} label="Pending Review" value={stats.pending} />
          <StatCard icon={IndianRupee} label="Total Earnings" value={`₹${Math.round(stats.earnings).toLocaleString('en-IN')}`} />
        </div>
        <div className="mt-6 rounded-lg border border-hairline bg-white">
          <div className="flex flex-wrap gap-2 border-b border-hairline p-4">
            {['all', 'active', 'pending', 'inactive'].map((tab) => (
              <button key={tab} onClick={() => setFilter(tab)} className={`rounded-full px-4 py-2 text-sm font-bold capitalize ${filter === tab ? 'bg-primary text-white' : 'bg-soft-stone text-body-muted'}`}>{tab}</button>
            ))}
          </div>
          {isLoading ? (
            <div className="grid h-64 place-items-center"><Loader2 className="animate-spin text-primary" /></div>
          ) : (
            <div className="divide-y divide-hairline">
              {filtered.map((car) => (
                <div key={car.id} className="grid gap-4 p-4 lg:grid-cols-[96px_1fr_auto] lg:items-center">
                  <img src={car.primary_image_url || 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=400&q=80'} alt="" className="h-24 w-24 rounded-md object-cover" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-black text-primary">{car.title}</h2>
                      {car.is_approved && car.is_available && (
                        <span className="rounded-full bg-pale-green px-2 py-1 text-xs font-black text-deep-green">Approved</span>
                      )}
                      {car.is_approved && !car.is_available && (
                        <span className="rounded-full bg-soft-stone px-2 py-1 text-xs font-black text-primary">Inactive</span>
                      )}
                      {!car.is_approved && car.status !== 'rejected' && (
                        <span className="rounded-full bg-soft-stone px-2 py-1 text-xs font-black text-body-muted">Pending Review</span>
                      )}
                      {car.status === 'rejected' && (
                        <span className="rounded-full bg-soft-stone px-2 py-1 text-xs font-black text-error">Rejected</span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-body-muted">{car.location_city} | ₹{Number(car.price_per_day).toLocaleString('en-IN')}/day | {car.average_rating} rating | {car.total_trips} trips | ₹{Number(car.total_earnings || 0).toLocaleString('en-IN')} earned</p>
                    {car.status === 'rejected' && car.rejection_reason && (
                      <p className="mt-1 text-xs font-bold text-error">Rejection reason: {car.rejection_reason}</p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => toggle(car.id)} className="rounded-full border border-hairline px-3 py-2 text-sm font-bold text-primary">Toggle availability</button>
                    <Link to={`/manager/availability?vehicle=${car.id}`} className="rounded-full border border-hairline px-3 py-2 text-sm font-bold text-primary">Block Dates</Link>
                    <Link to={`/manager/vehicles/${car.id}/edit`} className="grid h-10 w-10 place-items-center rounded-md border border-hairline bg-white text-primary"><Pencil size={18} /></Link>
                    <Link to={`/manager/vehicles/${car.id}/bookings`} className="rounded-full bg-primary px-3 py-2 text-sm font-bold text-white">Bookings</Link>
                    <button onClick={() => remove(car.id)} className="grid h-10 w-10 place-items-center rounded-md border border-hairline bg-white text-error"><Trash2 size={18} /></button>
                  </div>
                </div>
              ))}
              {filtered.length === 0 && <div className="p-10 text-center font-semibold text-muted">No vehicles in this view.</div>}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg border border-hairline bg-white p-5">
      <Icon className="text-primary" size={24} />
      <p className="mt-4 text-sm font-bold text-muted">{label}</p>
      <p className="mt-1 text-2xl font-black text-primary">{value}</p>
    </div>
  )
}
