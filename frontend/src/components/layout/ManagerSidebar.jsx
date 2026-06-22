import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { BarChart3, CalendarDays, Car as Vehicle, ClipboardList, Gauge, Headphones, Plus, UserRound, Wallet } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import WheelioLogo from './SigFleetLogo'

const links = [
  { to: '/manager/dashboard', label: 'Dashboard', icon: Gauge },
  { to: '/manager/vehicles', label: 'My Vehicles', icon: Vehicle },
  { to: '/manager/vehicles/add', label: 'Add Vehicle', icon: Plus },
  { to: '/manager/bookings', label: 'Bookings', icon: ClipboardList },
  { to: '/manager/availability', label: 'Availability', icon: CalendarDays },
  { to: '/manager/statistics', label: 'Statistics', icon: BarChart3 },
  { to: '/manager/earnings', label: 'Earnings', icon: Wallet },
  { to: '/manager/payouts', label: 'Payouts', icon: Wallet },
  { to: '/manager/profile', label: 'Profile', icon: UserRound },
]

function initials(name = 'Vehicle Manager') {
  return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()
}

export default function ManagerSidebar() {
  const { user } = useAuth()
  const navigate = useNavigate()
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-[#d9d9dd] bg-white text-[#212121] lg:flex">
      <div className="border-b border-[#d9d9dd] p-5">
        <button onClick={() => navigate('/')} className="inline-flex cursor-pointer items-center transition hover:opacity-80">
          <WheelioLogo textClassName="text-[#17171c]" />
        </button>
        <p className="mt-1 text-xs font-mono uppercase tracking-[0.24em] text-[#003c33]">Manager Console</p>
      </div>
      <div className="m-4 rounded-[16px] border border-[#d9d9dd] bg-[#f7f7f4] p-4">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-full bg-[#17171c] text-sm font-black text-white">{initials(user?.full_name)}</div>
          <div className="min-w-0">
            <p className="truncate font-medium text-[#212121]">{user?.full_name || 'Vehicle Manager'}</p>
            <span className="mt-1 inline-flex rounded-full border border-[#d9d9dd] bg-white px-2 py-0.5 text-xs font-mono text-[#616161]">Vehicle Manager</span>
          </div>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {links.map((item) => {
          const Icon = item.icon
          return (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition ${isActive ? 'bg-[#17171c] text-white' : 'text-[#616161] hover:bg-[#f7f7f4] hover:text-[#17171c]'}`}>
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>
      <div className="border-t border-[#d9d9dd] p-4">
        <NavLink to="/manager/support" className="flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium text-[#616161] hover:bg-[#f7f7f4] hover:text-[#17171c]">
          <Headphones size={18} /> Help & Support
        </NavLink>
        <p className="mt-4 px-3 text-xs font-mono text-[#93939f]">Build Phase D · v0.4</p>
      </div>
    </aside>
  )
}
