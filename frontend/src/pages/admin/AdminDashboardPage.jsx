import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowDownRight, ArrowUpRight, Car as Vehicle, ChevronRight, Headphones, IdCard, IndianRupee, TicketPercent, Users, WalletCards } from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatMoney, getAdmin, initials } from './adminApi'
import DailyBriefBanner from '../../components/agent/DailyBriefBanner'

const colors = ['#17171c', '#003c33', '#1863dc', '#75758a', '#d9d9dd']

function StatCard({ title, value, subtitle, icon: Icon, trend = 'up', to }) {
  const Trend = trend === 'down' ? ArrowDownRight : ArrowUpRight
  const navigate = useNavigate()
  return (
    <article onClick={() => to && navigate(to)} className="relative cursor-pointer rounded-[22px] border border-hairline bg-white p-5 transition-all duration-200 hover:scale-[1.02]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted">{title}</p>
          <div className="mt-2 text-3xl font-semibold text-primary">{value}</div>
        </div>
        <div className="grid h-11 w-11 place-items-center rounded-md bg-soft-stone text-deep-green">
          <Icon size={22} />
        </div>
      </div>
      <div className={`mt-4 flex items-center gap-1 text-sm font-semibold ${trend === 'down' ? 'text-error' : 'text-deep-green'}`}>
        <Trend size={16} />
        <span>{subtitle}</span>
      </div>
      <ChevronRight className="absolute bottom-4 right-4 text-hairline" size={18} />
    </article>
  )
}

function ChartCard({ title, children }) {
  return (
    <section className="overflow-hidden rounded-[22px] border border-hairline bg-white p-5">
      <h2 className="mb-4 text-base font-semibold text-primary">{title}</h2>
      <div className="h-56">
        {children}
      </div>
    </section>
  )
}

export default function AdminDashboardPage() {
  const [data, setData] = useState(null)
  const [daily, setDaily] = useState([])
  const [revenue, setRevenue] = useState([])
  const [users, setUsers] = useState([])
  const [feed, setFeed] = useState([])

  useEffect(() => {
    Promise.all([
      getAdmin('/stats/overview').catch((err) => {
        console.error("Overview stats failed", err);
        return {
          users: { total: 0, new_this_week: 0 },
          vehicles: { total: 0, approved: 0 },
          revenue: { this_month: 0, this_week: 0, total: 0 },
          bookings: { active_now: 0, this_month: 0, status_distribution: {} },
          pending: { kyc_count: 0, support_tickets_count: 0, car_approval_count: 0, payout_requests_count: 0 }
        };
      }),
      getAdmin('/analytics/daily-bookings').catch((err) => {
        console.error("Daily bookings failed", err);
        return [];
      }),
      getAdmin('/analytics/revenue', { year: new Date().getFullYear() }).catch((err) => {
        console.error("Revenue analytics failed", err);
        return [];
      }),
      getAdmin('/analytics/new-users').catch((err) => {
        console.error("New users analytics failed", err);
        return [];
      }),
      getAdmin('/analytics/activity-feed', { limit: 10 }).catch((err) => {
        console.error("Activity feed failed", err);
        return { items: [] };
      }),
    ]).then(([overview, dailyRows, revenueRows, userRows, feedRows]) => {
      setData(overview)
      setDaily(dailyRows || [])
      setRevenue(revenueRows || [])
      setUsers(userRows || [])
      setFeed(feedRows?.items || [])
    })
  }, [])

  if (!data) {
    return <div className="grid min-h-[60vh] place-items-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-hairline border-t-primary" /></div>
  }

  const statusData = Object.entries(data.bookings.status_distribution || {}).map(([name, value]) => ({ name, value }))
  const totalPlatformFees = revenue.reduce((sum, row) => sum + Number(row.platform_fee || 0), 0)
  const totalManagerPayouts = revenue.reduce((sum, row) => sum + Number(row.manager_payouts || 0), 0)
  const totalRefunds = revenue.reduce((sum, row) => sum + Number(row.refunds || 0), 0)
  const revenueBreakdown = [
    { name: 'Platform fees', value: totalPlatformFees },
    { name: 'Manager payouts', value: totalManagerPayouts },
    { name: 'Refunds issued', value: totalRefunds },
  ].filter((item) => item.value > 0)

  return (
    <div className="space-y-6">
      <DailyBriefBanner />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Users" value={data.users.total} subtitle={`${data.users.new_this_week} new this week`} icon={Users} to="/admin/users" />
        <StatCard title="Pending Managers" value={data.pending?.manager_approval_count || data.vehicle_managers?.pending || data.managers?.pending || 0} subtitle="Needs approval" icon={Users} trend={(data.pending?.manager_approval_count || data.vehicle_managers?.pending || data.managers?.pending || 0) ? 'up' : 'down'} to="/admin/users/managers" />
        <StatCard title="Total Vehicles" value={data.vehicles.total} subtitle={`${data.vehicles.approved} approved`} icon={Vehicle} to="/admin/vehicles" />
        <StatCard title="Active Bookings" value={data.bookings.active_now} subtitle={`${data.bookings.this_month} this month`} icon={WalletCards} to="/admin/bookings" />
        <StatCard title="Revenue Generated" value={formatMoney(data.revenue.total_revenue || data.revenue.total_all_time || 0)} subtitle={`${Number(data.revenue.revenue_growth_percent || 0).toFixed(1)}% this month`} icon={IndianRupee} trend={Number(data.revenue.revenue_growth_percent || 0) < 0 ? 'down' : 'up'} to="/admin/payments" />
        <StatCard title="Pending KYC" value={data.pending.kyc_count} subtitle="Needs review" icon={IdCard} trend={data.pending.kyc_count ? 'up' : 'down'} to="/admin/kyc" />
        <StatCard title="Support Tickets" value={data.pending.support_tickets_count} subtitle="Support queue" icon={Headphones} trend={data.pending.support_tickets_count ? 'up' : 'down'} to="/admin/support" />
        <StatCard title="Coupons" value="Manage" subtitle="Promotions" icon={TicketPercent} trend="up" to="/admin/coupons" />
      </section>

      <section className="grid gap-5 overflow-hidden rounded-[22px] border border-hairline bg-white p-5 xl:grid-cols-[1fr_1.1fr_0.9fr]">
        <div>
          <p className="font-mono-label text-deep-green">Revenue Statistics</p>
          <h2 className="mt-1 text-2xl font-semibold text-primary">Platform revenue</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Metric label="Total platform revenue" value={formatMoney(data.revenue.total || totalPlatformFees)} />
            <Metric label="This month's revenue" value={formatMoney(data.revenue.this_month)} />
            <Metric label="Platform fee collected" value={formatMoney(totalPlatformFees)} />
            <Metric label="Manager payouts" value={formatMoney(totalManagerPayouts)} />
          </div>
        </div>
        <div className="h-56 overflow-hidden rounded-[16px] border border-hairline bg-soft-stone p-3">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={revenue}><CartesianGrid strokeDasharray="3 3" stroke="#d9d9dd" /><XAxis dataKey="month" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip /><Line type="monotone" dataKey="platform_fee" stroke="#17171c" strokeWidth={3} dot={false} /><Line type="monotone" dataKey="manager_payouts" stroke="#003c33" strokeWidth={2} dot={false} /></LineChart>
          </ResponsiveContainer>
        </div>
        <div className="h-56 overflow-hidden">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart><Pie data={revenueBreakdown.length ? revenueBreakdown : [{ name: 'No revenue', value: 1 }]} dataKey="value" innerRadius={52} outerRadius={82}>{(revenueBreakdown.length ? revenueBreakdown : [{ name: 'No revenue' }]).map((entry, index) => <Cell key={entry.name} fill={colors[index % colors.length]} />)}</Pie><Tooltip /></PieChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <ChartCard title="Daily Bookings">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={daily}><CartesianGrid strokeDasharray="3 3" stroke="#d9d9dd" /><XAxis dataKey="date" hide /><YAxis allowDecimals={false} /><Tooltip /><Line type="monotone" dataKey="count" stroke="#17171c" strokeWidth={3} dot={false} /></LineChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Monthly Revenue">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenue}><CartesianGrid strokeDasharray="3 3" stroke="#d9d9dd" /><XAxis dataKey="month" /><YAxis /><Tooltip /><Bar dataKey="platform_fee" stackId="a" fill="#17171c" /><Bar dataKey="manager_payouts" stackId="a" fill="#003c33" /></BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Booking Status">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart><Pie data={statusData} dataKey="value" innerRadius={50} outerRadius={80} paddingAngle={3}>{statusData.map((entry, index) => <Cell key={entry.name} fill={colors[index % colors.length]} />)}</Pie><Tooltip /></PieChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="New Users">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={users}><CartesianGrid strokeDasharray="3 3" stroke="#d9d9dd" /><XAxis dataKey="month" /><YAxis allowDecimals={false} /><Tooltip /><Area type="monotone" dataKey="users" fill="#d9d9dd" stroke="#17171c" strokeWidth={3} /></AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1fr_1.4fr]">
        <div className="rounded-[22px] border border-hairline bg-white p-5">
          <h2 className="text-base font-semibold text-primary">Pending Actions</h2>
          <div className="mt-4 grid gap-3">
            <Link className="rounded-[16px] border border-hairline p-4 font-semibold hover:border-primary" to="/admin/kyc">KYC Queue: {data.pending.kyc_count}</Link>
            <Link className="rounded-[16px] border border-hairline p-4 font-semibold hover:border-primary" to="/admin/users/managers">Manager Approvals: {data.pending.manager_approval_count || 0}</Link>
            <Link className="rounded-[16px] border border-hairline p-4 font-semibold hover:border-primary" to="/admin/vehicles">Vehicle Approvals: {data.pending.car_approval_count}</Link>
            <Link className="rounded-[16px] border border-hairline p-4 font-semibold hover:border-primary" to="/admin/support">Support Tickets: {data.pending.support_tickets_count}</Link>
          </div>
        </div>
        <div className="rounded-[22px] border border-hairline bg-white p-5">
          <h2 className="text-base font-semibold text-primary">Activity Feed</h2>
          <div className="mt-4 space-y-3">
            {feed.map((item) => (
              <div key={item._id} className="flex gap-3 border-b border-hairline pb-3 last:border-0">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-white">{initials(item.payload?.actor_name || item.actor_id)}</div>
                <div>
                  <p className="font-semibold text-primary">{item.action?.replaceAll('_', ' ')} <span className="text-muted">on {item.entity_type}</span></p>
                  <p className="text-sm text-muted">{new Date(item.created_at).toLocaleString()}</p>
                </div>
              </div>
            ))}
            {!feed.length && <p className="text-sm font-medium text-muted">No activity yet.</p>}
          </div>
        </div>
      </section>
    </div>
  )
}

function Metric({ label, value }) {
  return <div className="rounded-[16px] bg-soft-stone p-4"><p className="font-mono-label text-muted">{label}</p><p className="mt-1 text-xl font-semibold text-primary">{value}</p></div>
}
