import React, { useEffect, useState } from 'react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import * as Dialog from '@radix-ui/react-dialog'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ChevronDown, Heart, Menu, User, Wallet, X } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../services/api'
import { redirectPathForRole, useAuthStore } from '../../context/AuthContext'
import NotificationBell from './NotificationBell'
import WheelioLogo from './SigFleetLogo'

function initials(name = 'User') {
  return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()
}

const roleDashboards = {
  customer: '/customer/dashboard',
  vehicle_manager: '/manager/dashboard',
  admin: '/admin/dashboard',
}

export default function Navbar() {
  const { user, logout } = useAuthStore()
  const [scrolled, setScrolled] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [wallet, setWallet] = useState(0)
  const [unread, setUnread] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!user) return
    api.get('/payments/wallet').then((response) => setWallet(response.data.balance || 0)).catch(() => setWallet(0))
    api.get('/notifications/unread-count').then((response) => setUnread(response.data.count || 0)).catch(() => setUnread(0))
  }, [user])

  const role = user?.role
  const nav = role === 'admin'
    ? [['Dashboard', '/admin/dashboard'], ['Users', '/admin/users'], ['Vehicles', '/admin/vehicles'], ['Bookings', '/admin/bookings']]
    : role === 'vehicle_manager'
      ? [['My Vehicles', '/manager/vehicles'], ['Bookings', '/manager/bookings'], ['Availability', '/manager/vehicles']]
      : [['Browse Vehicles', '/vehicles'], ['How it Works', '/how-it-works']]

  // Support ticket link — requires login
  const supportPath = user ? '/customer/support' : null

  const dashboardPath = redirectPathForRole(role)

  const logoutAndGo = () => {
    logout()
    toast.success('Logged out')
    setDrawer(false)
    navigate('/', { replace: true })
  }

  const headerTone = 'border-b border-[#d9d9dd] bg-white/95 backdrop-blur'
  const navLinkClass = 'text-sm font-medium text-[#616161] transition hover:text-[#17171c]'
  const navLinkActiveClass = 'text-sm font-medium text-[#17171c]'

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition ${headerTone}`}>
      <nav className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between px-4 py-4">
        <Link to="/">
          <WheelioLogo textClassName="text-[#17171c]" />
        </Link>
        <div className="hidden items-center gap-8 md:flex">
          {nav.map(([label, to]) => <NavLink key={to} to={to} className={({ isActive }) => (isActive ? navLinkActiveClass : navLinkClass)}>{label}</NavLink>)}
          {/* Support Ticket — requires login */}
          {!role && (
            <button
              onClick={() => navigate('/auth/login', { state: { from: '/contact' } })}
              className={navLinkClass}
            >
              Support Ticket
            </button>
          )}
          {role === 'customer' && (
            <NavLink to="/customer/support" className={({ isActive }) => (isActive ? navLinkActiveClass : navLinkClass)}>
              Support
            </NavLink>
          )}
        </div>
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <NotificationBell />
              <button
                onClick={() => navigate(dashboardPath)}
                className={navLinkClass}
              >
                Go to Dashboard →
              </button>
              <DropdownMenu.Root>
                <DropdownMenu.Trigger className="flex min-h-11 items-center gap-2 rounded-full border border-[#d9d9dd] bg-white px-2 py-1.5 text-[#212121]">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-[#17171c] text-sm font-black text-white">{initials(user.full_name)}</span>
                  <ChevronDown size={16} />
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content align="end" className="z-[60] w-64 rounded-[16px] border border-[#d9d9dd] bg-white p-2 shadow-none">
                    <div className="flex items-center gap-3 border-b border-[#d9d9dd] p-3">
                      <span className="grid h-11 w-11 place-items-center rounded-full bg-[#17171c] text-sm font-black text-white">{initials(user.full_name)}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-[#212121]">{user.full_name}</p>
                          {role === 'vehicle_manager' && <span className="rounded-full border border-[#d9d9dd] px-2 py-0.5 text-[10px] font-mono uppercase text-[#003c33]">Manager</span>}
                          {role === 'admin' && <span className="rounded-full border border-[#d9d9dd] px-2 py-0.5 text-[10px] font-mono uppercase text-[#17171c]">Admin</span>}
                        </div>
                        <p className="text-xs text-[#616161]">{user.email}</p>
                      </div>
                    </div>
                    {role === 'customer' && (
                      <>
                        <MenuItem to="/customer/dashboard" icon={User}>Go to Dashboard</MenuItem>
                        <MenuItem to="/customer/bookings">My Bookings</MenuItem>
                        <MenuItem to="/customer/bookings/history">Rental History</MenuItem>
                        <MenuItem to="/customer/track/latest">Track Rental</MenuItem>
                        <MenuItem to="/customer/wallet" icon={Wallet}>Wallet (₹{Math.round(wallet).toLocaleString('en-IN')})</MenuItem>
                        <MenuItem to="/dashboard/kyc">KYC</MenuItem>
                      </>
                    )}
                    {role === 'vehicle_manager' && (
                      <>
                        <MenuItem to="/manager/dashboard">Manager Dashboard</MenuItem>
                        <MenuItem to="/manager/vehicles">My Vehicles</MenuItem>
                        <MenuItem to="/manager/bookings">Booking Requests</MenuItem>
                        <MenuItem to="/manager/earnings">Rental Statistics</MenuItem>
                      </>
                    )}
                    {role === 'admin' && (
                      <>
                        <MenuItem to="/admin/dashboard">Admin Dashboard</MenuItem>
                        <MenuItem to="/admin/users">User Management</MenuItem>
                        <MenuItem to="/admin/vehicles">Vehicles</MenuItem>
                      </>
                    )}
                    <div className="my-1 border-t border-[#d9d9dd]" />
                    <MenuItem to={role === 'vehicle_manager' ? '/manager/profile' : role === 'customer' ? '/customer/profile' : '/admin/dashboard'} icon={User}>My Profile</MenuItem>
                    <MenuItem to={role === 'customer' ? '/customer/notifications' : '/dashboard/notifications'}>Notifications</MenuItem>
                    {role === 'customer' && <MenuItem to="/wishlist" icon={Heart}>Wishlist</MenuItem>}
                    <MenuItem to="/dashboard/support">Support</MenuItem>
                    <button onClick={logoutAndGo} className="w-full rounded-md px-3 py-2 text-left text-sm font-medium text-error hover:bg-[#fff5f5]">Logout</button>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </>
          ) : (
            <>
              <Link to="/auth/login" className="rounded-full border border-[#d9d9dd] bg-white px-4 py-2 text-sm font-medium text-[#17171c] transition hover:border-[#17171c] hover:bg-[#f7f7f4]">Login</Link>
              <Link to="/auth/register" className="rounded-full bg-[#17171c] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0e0e12]">Register</Link>
            </>
          )}
        </div>
        <button onClick={() => setDrawer(true)} className="grid h-11 w-11 place-items-center rounded-md border border-[#d9d9dd] bg-white text-[#17171c] md:hidden" aria-label="Open navigation menu"><Menu size={21} /></button>
      </nav>
      <Dialog.Root open={drawer} onOpenChange={setDrawer}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/35 md:hidden" />
          <Dialog.Content className="fixed bottom-0 right-0 top-0 z-[71] w-[min(88vw,22rem)] bg-white p-5 shadow-none transition md:hidden">
            <Dialog.Title className="sr-only">Navigation menu</Dialog.Title>
            <Dialog.Description className="sr-only">Main navigation links and account options.</Dialog.Description>
            <div className="flex items-center justify-between">
              <Link to="/" onClick={() => setDrawer(false)}>
                <WheelioLogo textClassName="text-[#17171c]" />
              </Link>
              <Dialog.Close className="grid h-11 w-11 place-items-center rounded-md hover:bg-zinc-100" aria-label="Close navigation menu"><X size={20} /></Dialog.Close>
            </div>
            <div className="mt-8 grid gap-2">
              {nav.map(([label, to]) => <Link key={to} to={to} onClick={() => setDrawer(false)} className="rounded-md px-3 py-3 font-medium text-[#212121] hover:bg-zinc-100">{label}</Link>)}
              {/* Support Ticket — requires login */}
              {!user && (
                <button
                  onClick={() => { setDrawer(false); navigate('/auth/login', { state: { from: '/contact' } }) }}
                  className="rounded-md px-3 py-3 text-left font-medium text-[#212121] hover:bg-zinc-100"
                >
                  Support Ticket
                </button>
              )}
              {user ? (
                <>
                  <Link to={role === 'customer' ? '/customer/notifications' : '/dashboard/notifications'} onClick={() => setDrawer(false)} className="flex items-center justify-between rounded-md px-3 py-3 font-medium text-[#212121]">Notifications <span className="rounded-full border border-[#d9d9dd] px-2 py-0.5 text-xs text-[#616161]">{unread}</span></Link>
                  <Link to={dashboardPath} onClick={() => setDrawer(false)} className="rounded-md px-3 py-3 font-medium text-[#212121]">Dashboard</Link>
                  {role === 'customer' && <Link to="/customer/bookings" onClick={() => setDrawer(false)} className="rounded-md px-3 py-3 font-medium text-[#212121]">My Bookings</Link>}
                  <Link to={role === 'customer' ? '/customer/wallet' : '/dashboard/wallet'} onClick={() => setDrawer(false)} className="rounded-md px-3 py-3 font-medium text-[#212121]">Wallet (₹{Math.round(wallet).toLocaleString('en-IN')})</Link>
                  {role === 'vehicle_manager' && <Link to="/manager/bookings" onClick={() => setDrawer(false)} className="rounded-md px-3 py-3 font-medium text-[#212121]">Booking Requests</Link>}
                  <button onClick={logoutAndGo} className="rounded-md px-3 py-3 text-left font-medium text-error">Logout</button>
                </>
              ) : (
                <>
                  <Link to="/auth/login" onClick={() => setDrawer(false)} className="rounded-full border border-[#d9d9dd] px-3 py-3 text-center font-medium text-[#17171c]">Login</Link>
                  <Link to="/auth/register" onClick={() => setDrawer(false)} className="rounded-full bg-[#17171c] px-3 py-3 text-center font-medium text-white">Register</Link>
                </>
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </header>
  )
}

function MenuItem({ to, icon: Icon, children }) {
  return <DropdownMenu.Item asChild><Link to={to} className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-black text-zinc-700 hover:bg-zinc-100">{Icon && <Icon size={16} />}{children}</Link></DropdownMenu.Item>
}
