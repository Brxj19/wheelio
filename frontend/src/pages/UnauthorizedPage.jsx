import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuthStore } from '../context/AuthContext'

const dashboards = {
  customer: '/customer/dashboard',
  vehicle_manager: '/manager/dashboard',
  admin: '/admin/dashboard',
}

export default function UnauthorizedPage() {
  const location = useLocation()
  const { user } = useAuthStore()
  const requiredRole = location.state?.requiredRole
  const dashboard = dashboards[user?.role] || '/'

  return (
    <main className="grid min-h-screen place-items-center bg-white px-4">
      <section className="w-full max-w-lg rounded-lg border border-hairline bg-white p-8 text-center">
        <ShieldAlert className="mx-auto text-primary" size={48} />
        <h1 className="mt-5 text-2xl font-black text-ink">You don't have permission to access this page.</h1>
        <p className="mt-3 text-sm font-bold text-muted">
          {requiredRole ? `${requiredRole} access is required. ` : ''}
          Vehicle Manager access is assigned by an admin.
        </p>
        <Link to={dashboard} className="mt-6 inline-flex rounded-full bg-primary px-5 py-3 font-black text-white">
          Go to my dashboard
        </Link>
      </section>
    </main>
  )
}
