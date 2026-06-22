import React from 'react'
import * as Accordion from '@radix-ui/react-accordion'
import { Link } from 'react-router-dom'
import { Check, ChevronDown } from 'lucide-react'
import Navbar from '../../components/layout/Navbar'

import WheelioLogo from '../../components/layout/SigFleetLogo'

export function PublicShell({ children }) {
  return <main className="min-h-screen bg-white text-[#212121]"><Navbar />{children}<Footer /></main>
}


export function PageHero({ eyebrow, title, subtitle, image }) {
  return <section className="relative overflow-hidden bg-[#17171c] px-4 pb-20 pt-32 text-white"><img src={image || 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1600'} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" /><div className="absolute inset-0 bg-gradient-to-r from-[#17171c]/85 to-[#003c33]/55" /><div className="relative mx-auto max-w-7xl"><p className="font-mono-label text-white/70">{eyebrow}</p><h1 className="font-display mt-4 max-w-4xl text-4xl font-semibold md:text-6xl">{title}</h1>{subtitle && <p className="mt-5 max-w-2xl text-lg font-normal text-white/80">{subtitle}</p>}</div></section>
}

export function Section({ title, subtitle, children, className = '' }) {
  return <section className={`px-4 py-section ${className}`}><div className="mx-auto max-w-7xl"><div className="mb-8"><h2 className="font-display text-3xl font-semibold md:text-4xl">{title}</h2>{subtitle && <p className="mt-3 max-w-3xl text-lg font-normal text-[#56565d]">{subtitle}</p>}</div>{children}</div></section>
}

export function Flow({ items }) {
  return <div className="grid gap-4 md:grid-cols-3">{items.map((item, index) => <div key={item.title} className="rounded-[16px] border border-[#d9d9dd] bg-white p-5"><span className="grid h-11 w-11 place-items-center rounded-full bg-[#17171c] font-display text-lg font-semibold text-white">{index + 1}</span><h3 className="mt-4 font-semibold">{item.title}</h3><p className="mt-2 text-sm font-normal text-[#56565d]">{item.text}</p></div>)}</div>
}

export function FeatureGrid({ items }) {
  return <div className="grid gap-4 md:grid-cols-4">{items.map((item) => <div key={item.title} className="rounded-[16px] border border-[#d9d9dd] bg-white p-5"><Check className="text-[#003c33]" /><h3 className="mt-4 font-semibold">{item.title}</h3><p className="mt-2 text-sm font-normal text-[#56565d]">{item.text}</p></div>)}</div>
}

export function FAQBlock({ items }) {
  return <Accordion.Root type="single" collapsible className="space-y-3">{items.map(([q, a]) => <Accordion.Item key={q} value={q} className="rounded-[16px] border border-[#d9d9dd] bg-white px-5"><Accordion.Trigger className="flex w-full items-center justify-between py-4 text-left font-semibold">{q}<ChevronDown size={18} /></Accordion.Trigger><Accordion.Content className="pb-4 font-normal text-[#56565d]">{a}</Accordion.Content></Accordion.Item>)}</Accordion.Root>
}

export function CTA({ title = 'Ready to drive?', to = '/vehicles', label = 'Explore vehicles' }) {
  return <section className="px-4 py-16"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 rounded-[22px] border border-[#d9d9dd] bg-[#003c33] p-8 text-white"><h2 className="font-display text-3xl font-semibold">{title}</h2><Link to={to} className="rounded-full bg-white px-5 py-3 font-semibold text-[#17171c]">{label}</Link></div></section>
}

function Footer() {
  return (
    <footer className="border-t border-[#d9d9dd] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-section">
        <div className="grid gap-8 rounded-[22px] bg-[#17171c] p-8 text-white lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="font-mono-label text-[#ff7759]">AI moves fast</p>
            <h2 className="mt-3 max-w-lg font-display text-4xl font-medium leading-tight md:text-5xl">Build rental operations with a calmer, cleaner shell.</h2>
            <p className="mt-3 max-w-xl text-sm font-normal text-white/70">
              Search, booking, support, and account flows stay the same. This footer and shell only change the presentation layer.
            </p>
          </div>
          <form className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="sr-only" htmlFor="newsletter-email">Email address</label>
            <input
              id="newsletter-email"
              type="email"
              className="input border-white/15 bg-white/5 text-white placeholder:text-white/40 focus:border-[#9b60aa] focus:ring-[#4c6ee6]"
              placeholder="Email address"
            />
            <button type="button" className="inline-flex items-center justify-center rounded-full bg-white px-5 py-3 font-medium text-[#17171c]">
              →
            </button>
          </form>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <Link to="/"><WheelioLogo textClassName="text-[#17171c]" /></Link>
            <p className="mt-2 max-w-xl text-sm font-normal text-[#6b6b70]">
              A premium full-stack platform for self-drive vehicle rentals, manager earnings, wallet payments, KYC, support, and admin operations.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm font-semibold text-[#56565d]">
            <Link to="/terms">Terms</Link>
            <Link to="/privacy">Privacy</Link>
            <Link to="/refund-policy">Refunds</Link>
            <Link to="/contact">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}


export const customerFlow = [
  { title: 'Search', text: 'Pick your city, trip dates, and preferred vehicle category.' },
  { title: 'Select', text: 'Compare verified manager vehicles by price, rating, location, and features.' },
  { title: 'KYC', text: 'Upload identity and driving documents for secure approval.' },
  { title: 'Book', text: 'Pay securely through wallet or simulated payment methods.' },
  { title: 'Pickup', text: 'Meet the manager, inspect the vehicle, and start your trip.' },
  { title: 'Return', text: 'Return on time, settle extras, and review the experience.' },
]

export const managerFlow = [
  { title: 'Register', text: 'Create a manager account and complete profile verification.' },
  { title: 'Photos', text: 'Upload clear vehicle photos and ownership details.' },
  { title: 'Pricing', text: 'Set day/hour prices, limits, and availability blocks.' },
  { title: 'Receive bookings', text: 'Approve suitable customers and manage requests.' },
  { title: 'Meet customer', text: 'Complete pickup inspection and hand over keys.' },
  { title: 'Earn', text: 'Get earnings credited after trip completion and request payouts.' },
]
