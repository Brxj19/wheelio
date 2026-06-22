import React, { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Car as Vehicle,
  ClipboardList,
  CreditCard,
  Settings,
  Headphones,
  CalendarDays,
  BadgeCheck,
  TicketPercent,
  LogOut,
  ChevronDown,
  ChevronRight,
  BarChart3,
  Star,
} from 'lucide-react'
import { useAuthStore } from '../../context/AuthContext'
import WheelioLogo from './SigFleetLogo'
import toast from 'react-hot-toast'

// Links definition per role
const ROLE_LINKS = {
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/vehicles/manage', label: 'Manage Vehicles', icon: Vehicle },
    { to: '/admin/kyc', label: 'Approve KYC', icon: BadgeCheck },
    { to: '/admin/support', label: 'Support', icon: Headphones },
    { to: '/admin/coupons', label: 'Coupons', icon: TicketPercent },
    { to: '/admin/payments', label: 'Payments', icon: CreditCard },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ],
  vehicle_manager: [
    { to: '/manager/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/manager/vehicles', label: 'Vehicles', icon: Vehicle },
    { to: '/manager/bookings', label: 'Assignments', icon: ClipboardList },
    { to: '/manager/support', label: 'Support Tickets', icon: Headphones },
    { to: '/manager/statistics', label: 'Reports', icon: BarChart3 },
    { to: '/manager/profile', label: 'Settings', icon: Settings },
  ],
  customer: [
    { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/customer/bookings', label: 'My Bookings', icon: CalendarDays },
    { to: '/vehicles', label: 'Browse Vehicles', icon: Vehicle },
    { to: '/customer/kyc', label: 'KYC Verification', icon: BadgeCheck },
    { to: '/dashboard/reviews', label: 'My Reviews', icon: Star },
    { to: '/customer/profile', label: 'Account Settings', icon: Settings },
  ],
}

const ROLE_SUBTITLES = {
  admin: 'Admin Console',
  vehicle_manager: 'Manager Console',
  customer: 'Customer Panel',
}

function initials(name = 'User') {
  return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()
}

export default function Sidebar({ onCloseMobile }) {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const role = user?.role || 'customer'
  const links = ROLE_LINKS[role] || ROLE_LINKS.customer
  const subtitle = ROLE_SUBTITLES[role] || ROLE_SUBTITLES.customer

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    navigate('/', { replace: true })
    if (onCloseMobile) onCloseMobile()
  }

  return (
    <aside className="flex h-full w-full flex-col border-r border-[#d9d9dd] bg-white text-[#212121]">
      <div className="flex h-16 items-center border-b border-[#d9d9dd] px-5">
        <Link
          to="/"
          onClick={onCloseMobile}
          className="block cursor-pointer transition hover:opacity-80"
        >
          <WheelioLogo textClassName="text-[#212121]" />
          <p className="mt-0.5 ml-11 text-[10px] font-mono uppercase tracking-[0.24em] text-[#003c33]">{subtitle}</p>
        </Link>
      </div>

      <NavLink
        to={role === 'customer' ? '/customer/profile' : role === 'vehicle_manager' ? '/manager/profile' : '/admin/dashboard'}
        onClick={onCloseMobile}
        className="m-4 block rounded-[16px] border border-[#d9d9dd] bg-[#f7f7f4] p-4 transition hover:bg-white"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#17171c] text-sm font-black text-white">
            {user?.profile_picture
              ? <img src={user.profile_picture} alt="" className="h-10 w-10 rounded-full object-cover" />
              : initials(user?.full_name)
            }
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-[#212121]">{user?.full_name || 'Wheelio User'}</p>
            <span className="mt-0.5 inline-flex rounded-full border border-[#d9d9dd] bg-white px-2 py-0.5 text-[10px] font-mono capitalize text-[#616161]">
              {role.replace('_', ' ')}
            </span>
          </div>
        </div>
      </NavLink>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {links.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onCloseMobile}
              className={({ isActive }) => `flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition ${isActive ? 'bg-[#17171c] text-white' : 'text-[#616161] hover:bg-[#f7f7f4] hover:text-[#17171c]'}`}
            >
              <Icon size={18} className="shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="space-y-1 border-t border-[#d9d9dd] p-4">
        {role === 'customer' && (
          <NavLink
            to="/customer/support"
            onClick={onCloseMobile}
            className={({ isActive }) => `flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition ${isActive ? 'bg-[#17171c] text-white' : 'text-[#616161] hover:bg-[#f7f7f4] hover:text-[#17171c]'}`}
          >
            <Headphones size={18} />
            <span>Help & Support</span>
          </NavLink>
        )}
        <button
          onClick={handleLogout}
          className="flex h-11 w-full items-center gap-3 rounded-md px-3 text-sm font-medium text-error transition hover:bg-[#fff5f5]"
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
        <p className="mt-2 text-center text-[10px] font-mono text-[#93939f]">Wheelio Console · v1.0</p>
      </div>
    </aside>
  )
}
