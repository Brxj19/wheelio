import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, Clock, Copy } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuthStore } from '../../context/AuthContext'
import { formatMoney } from '../../utils/searchData'
import { formatDateTime } from '../../utils/bookingUtils'

export default function BookingSuccessPage() {
  const [params] = useSearchParams()
  const { user } = useAuthStore()
  const ref = params.get('ref') || ''
  const summary = useMemo(() => {
    try {
      return JSON.parse(sessionStorage.getItem('cohere_last_booking_success') || '{}')
    } catch {
      return {}
    }
  }, [])
  const isPending = summary.status === 'pending'

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-white px-4 py-10">
      <div className="absolute inset-0 pointer-events-none">{Array.from({ length: 42 }).map((_, index) => <motion.span key={index} className="absolute h-2.5 w-2.5 rounded-full" style={{ left: `${(index * 37) % 100}%`, top: `${(index * 19) % 100}%`, background: ['#17171c', '#003c33', '#ff7759', '#1863dc'][index % 4] }} initial={{ scale: 0, y: 0 }} animate={{ scale: [0, 1, 0], y: [-20, 90] }} transition={{ duration: 1.4, delay: index * 0.02 }} />)}</div>
      <section className="relative w-full max-w-xl rounded-lg border border-hairline bg-white p-8 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 180 }}>
          {isPending ? <Clock className="mx-auto text-action-blue" size={82} /> : <CheckCircle2 className="mx-auto text-deep-green" size={82} />}
        </motion.div>
        <h1 className="mt-5 font-display text-4xl font-black text-primary">{isPending ? 'Booking Pending' : 'Booking Confirmed!'}</h1>
        <div className="mt-5 inline-flex items-center gap-3 rounded-md border border-hairline bg-soft-stone px-4 py-3 font-mono text-lg font-black text-primary">{ref}<button onClick={() => navigator.clipboard?.writeText(ref)}><Copy size={17} /></button></div>
        <div className="mt-5 space-y-1 text-sm font-bold text-body-muted">
          <p>{summary.car?.title}</p>
          {summary.pickup_datetime && <p>{formatDateTime(summary.pickup_datetime)} - {formatDateTime(summary.return_datetime)}</p>}
          {summary.total_amount && <p>{isPending ? 'Amount due after approval' : 'Total paid'}: ₹{formatMoney(summary.total_amount)}</p>}
        </div>
        <p className="mt-5 text-sm font-bold text-muted">
          {isPending
            ? `Your request was sent to the vehicle manager. You will be notified of the confirmation within 24 hours at ${user?.email || 'your email'}.`
            : `A confirmation email has been sent to ${user?.email || 'your email'}.`}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to={summary.id ? `/dashboard/bookings/${summary.id}` : '/dashboard/bookings'} className="rounded-full bg-primary px-4 py-3 font-black text-white">View Booking Details</Link>
          <Link to="/vehicles" className="rounded-full border border-hairline px-4 py-3 font-black text-primary">Explore More Cars</Link>
          <Link to="/" className="rounded-full border border-hairline px-4 py-3 font-black text-primary">Go Home</Link>
        </div>
      </section>
    </main>
  )
}
