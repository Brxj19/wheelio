import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CalendarDays, Car as Vehicle, CheckCircle2, ChevronRight, Clock, IndianRupee, Plus, Route, Star, Trophy } from 'lucide-react'
import DailyBriefBanner from '../../components/agent/DailyBriefBanner'
import api from '../../services/api'
import { getManager, money } from './managerApi'
import { formatDateTime, moneyLabel, statusClass } from '../../utils/bookingUtils'
import { useAuth } from '../../context/AuthContext'

function Count({ value, formatter = (x) => x }) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const target = Number(value || 0)
    const id = window.setInterval(() => setShown((current) => {
      const next = current + Math.max(target / 16, 1)
      if (next >= target) {
        window.clearInterval(id)
        return target
      }
      return next
    }), 20)
    return () => window.clearInterval(id)
  }, [value])
  return formatter(Math.round(shown))
}

export default function ManagerDashboardPage() {
  const [summary, setSummary] = useState(null)
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [monthly, setMonthly] = useState([])
  const [vehicles, setCars] = useState([])
  const [bookings, setBookings] = useState([])

  async function load() {
    const [summaryData, profileData, monthlyData, carsData, bookingsData] = await Promise.all([
      getManager('/stats').catch(() => null),
      getManager('/profile').catch(() => null),
      getManager('/earnings/monthly', { year: new Date().getFullYear() }).catch(() => []),
      api.get('/vehicles/manager/my-vehicles').catch(() => ({ data: { vehicles: [] } })),
      api.get('/bookings/', { params: { as_role: 'vehicle_manager', limit: 5 } }).catch(() => ({ data: { bookings: [] } })),
    ])
    setSummary(summaryData || { total_vehicles: 0, active_vehicles: 0, pending_requests: 0, active_rentals: 0, this_month_revenue: 0, acceptance_rate: 0, monthly_bookings: [] })
    setProfile(profileData)
    setMonthly((monthlyData || []).slice(-6))
    setCars(carsData.data?.vehicles || carsData.vehicles || [])
    setBookings(bookingsData.data?.bookings || bookingsData.bookings || [])
  }

  useEffect(() => { load() }, [])
  const topTrips = useMemo(() => vehicles.slice().sort((a, b) => Number(b.total_trips || 0) - Number(a.total_trips || 0)).slice(0, 3).map((car) => ({ name: car.title, value: car.total_trips || 0 })), [vehicles])
  if (!summary) return <div className="grid min-h-screen place-items-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-hairline border-t-primary" /></div>

  const inactiveVehicles = Math.max(Number(summary.total_vehicles || 0) - Number(summary.active_vehicles || 0), 0)
  const acceptanceTone = Number(summary.acceptance_rate || 0) >= 85 ? 'text-deep-green' : Number(summary.acceptance_rate || 0) >= 70 ? 'text-action-blue' : 'text-slate'

  return <div className="px-4 py-8"><section className="mx-auto max-w-7xl space-y-6"><DailyBriefBanner /><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-mono-label text-deep-green">Manager Dashboard</p><h1 className="mt-2 font-display text-3xl font-semibold text-primary">Welcome back, {user?.full_name || profile?.profile?.user?.full_name || 'Manager'}</h1><span className="mt-2 inline-flex rounded-full bg-soft-stone px-3 py-1 text-xs font-semibold text-primary">Vehicle Manager</span></div><div className="flex gap-2"><Link to="/manager/vehicles/add" className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-3 font-semibold text-white"><Plus size={18} /> Add New Vehicle</Link><Link to="/manager/payouts" className="rounded-full border border-hairline bg-white px-4 py-3 font-semibold text-primary">Withdraw Earnings</Link></div></div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"><Stat icon={Vehicle} label="My Vehicles" value={<Count value={summary.total_vehicles} />} sub={`Active: ${summary.active_vehicles || 0} | Inactive: ${inactiveVehicles}`} to="/manager/vehicles" /><Stat icon={Clock} label="Active Bookings" value={summary.pending_requests} sub="Awaiting your approval" danger={summary.pending_requests > 0} to="/manager/bookings" /><Stat icon={IndianRupee} label="Total Earnings" value={money(summary.this_month_revenue)} sub="Net after platform fee" to="/manager/earnings" /><Stat icon={Route} label="Active Trips" value={summary.active_rentals} sub="Currently on the road" tone="text-[#003c33]" to="/manager/trips/active" /><Stat icon={CheckCircle2} label="Pending Inspections" value={summary.active_rentals} sub="Inspect active returns" tone={acceptanceTone} to="/manager/bookings?tab=active" /></div>
    {profile?.profile?.is_super_manager && <div className="rounded-[22px] border border-hairline bg-deep-green p-5 text-white"><div className="flex items-center gap-3"><Trophy size={28} /><div><h2 className="text-xl font-semibold">You're a Super Manager!</h2><p className="font-normal">Criteria: {profile?.stats?.super_manager_criteria?.completed_trips || 0} trips, {profile?.stats?.super_manager_criteria?.average_rating || 0} rating, {profile?.stats?.super_manager_criteria?.acceptance_rate || 0}% acceptance, {profile?.stats?.super_manager_criteria?.manager_cancellations_90d || 0} recent manager cancellations.</p></div></div></div>}
    <div className="grid gap-5 xl:grid-cols-2"><Chart title="Rental Statistics"><ResponsiveContainer width="100%" height={260}><BarChart data={summary.monthly_bookings || monthly}><XAxis dataKey="month" /><YAxis /><Tooltip /><Bar dataKey="approved" fill="#003c33" /><Bar dataKey="rejected" fill="#17171c" /></BarChart></ResponsiveContainer></Chart><Chart title="Trips Per Vehicle">{topTrips.length ? <ResponsiveContainer width="100%" height={260}><PieChart><Pie data={topTrips} dataKey="value" innerRadius={60} outerRadius={95}>{topTrips.map((item, index) => <Cell key={item.name} fill={['#17171c', '#003c33', '#75758a'][index]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer> : <Empty />}</Chart></div>
    <div className="grid gap-5 xl:grid-cols-[1fr_1.2fr]"><section className="rounded-[22px] border border-hairline bg-white p-5"><div className="flex items-center justify-between"><h2 className="font-semibold text-primary">Active Listings</h2><Link to="/manager/vehicles" className="text-sm font-semibold text-primary">View All</Link></div><div className="mt-4 grid gap-3">{vehicles.slice(0, 3).map((car) => <div key={car.id} className="flex items-center gap-3 rounded-[16px] border border-hairline p-3"><img alt="" src={car.primary_image_url || '/vite.svg'} className="h-16 w-20 rounded object-cover" /><div className="min-w-0 flex-1"><p className="truncate font-semibold text-primary">{car.title}</p><p className="text-sm font-medium text-body-muted">{car.average_rating} ★ · {car.total_trips} trips</p></div><span className={`rounded-full px-2 py-1 text-xs font-semibold ${car.is_available && car.is_approved ? 'bg-pale-green text-deep-green' : 'bg-soft-stone text-primary'}`}>{car.is_available && car.is_approved ? 'Active' : 'Review'}</span></div>)}</div></section><section className="rounded-[22px] border border-hairline bg-white p-5"><h2 className="font-semibold text-primary">Recent Bookings</h2><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="text-xs uppercase text-muted"><tr><th className="py-2">Customer</th><th>Vehicle</th><th>Dates</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead><tbody>{bookings.map((booking) => <tr key={booking.id} className="border-t border-hairline"><td className="py-3 font-medium text-primary">{booking.counterparty?.name}</td><td>{booking.car?.title}</td><td>{formatDateTime(booking.pickup_datetime)}</td><td className="font-semibold text-primary">{moneyLabel(booking.manager_earnings)}</td><td><span className={`rounded-full px-2 py-1 text-xs font-semibold capitalize ${statusClass(booking.status)}`}>{booking.status}</span></td><td><Link to="/manager/bookings" className="font-semibold text-primary">Open</Link></td></tr>)}</tbody></table></div></section></div>
  </section></div>
}

function Stat({ icon: Icon, label, value, sub, danger, tone = 'text-primary', to }) {
  const body = <><Icon className={danger ? 'text-error' : tone} size={23} /><p className="mt-4 text-sm font-medium text-muted">{label}</p><p className="mt-1 text-2xl font-semibold text-primary">{value}</p>{sub && <p className="mt-1 text-xs font-medium text-muted">{sub}</p>}{to && <ChevronRight className="absolute bottom-4 right-4 text-hairline" size={18} />}</>
  return to ? <Link to={to} className="relative cursor-pointer rounded-[22px] border border-hairline bg-white p-5 transition-all duration-200 hover:scale-[1.02]">{body}</Link> : <div className="relative rounded-[22px] border border-hairline bg-white p-5">{body}</div>
}

function Chart({ title, children }) {
  return <section className="rounded-[22px] border border-hairline bg-white p-5"><h2 className="mb-4 font-semibold text-primary">{title}</h2>{children}</section>
}

function Empty() {
  return <div className="grid h-64 place-items-center text-sm font-medium text-muted">No trips yet.</div>
}
