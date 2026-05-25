import AdminNav from '../components/AdminNav'
import GlassCard from '../components/GlassCard'
import StatusBadge from '../components/StatusBadge'
import PageHeader from '../components/PageHeader'
import { CardSkeleton } from '../components/LoadingSkeleton'
import { useTodayOrders } from '../hooks/useOrders'
import { useTodayBookings } from '../hooks/useBookings'
import { formatCurrency, formatTime, formatDate } from '../lib/utils'
import { calcOrderRevenue as calcRevenue } from '../lib/orderQueries'

function StatCard({ label, value, sub, icon }) {
  return (
    <GlassCard className="flex items-start gap-4">
      <div className="p-2.5 rounded bg-gold/10 text-gold shrink-0">{icon}</div>
      <div>
        <p className="text-xs text-warm-white/40 font-sans tracking-widest uppercase mb-1">{label}</p>
        <p className="font-serif text-3xl font-light text-warm-white">{value}</p>
        {sub && <p className="text-xs text-warm-white/35 font-sans mt-0.5">{sub}</p>}
      </div>
    </GlassCard>
  )
}

export default function AdminDashboard() {
  const { data: todayOrders = [], isLoading: ordersLoading } = useTodayOrders()
  const { data: todayBookings = [], isLoading: bookingsLoading } = useTodayBookings()

  const revenue = calcRevenue(todayOrders)
  const pendingOrders = todayOrders.filter(o => o.status === 'pending')
  const activeBookings = todayBookings.filter(b => b.status !== 'cancelled')
  const recentOrders = todayOrders.slice(0, 5)
  const recentBookings = todayBookings.slice(0, 5)

  return (
    <div className="flex min-h-screen bg-obsidian">
      <AdminNav />

      <main className="flex-1 p-8 overflow-auto">
        <PageHeader
          title="Dashboard"
          subtitle={`Today — ${formatDate(new Date().toISOString())}`}
        />

        {/* Stat cards */}
        {ordersLoading || bookingsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
            {[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
            <StatCard
              label="Today's Orders"
              value={todayOrders.length}
              sub={`${pendingOrders.length} pending`}
              icon={<OrderIcon />}
            />
            <StatCard
              label="Revenue"
              value={formatCurrency(revenue)}
              sub="Today's total"
              icon={<RevenueIcon />}
            />
            <StatCard
              label="Bookings"
              value={activeBookings.length}
              sub="Active today"
              icon={<BookingIcon />}
            />
            <StatCard
              label="Pending Orders"
              value={pendingOrders.length}
              sub="Awaiting kitchen"
              icon={<PendingIcon />}
            />
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <GlassCard className="p-0 overflow-hidden">
            <div className="px-6 py-4 border-b border-gold/10">
              <h3 className="font-serif text-lg font-light text-warm-white">Recent Orders</h3>
            </div>
            {ordersLoading ? (
              <div className="p-6"><CardSkeleton /></div>
            ) : recentOrders.length === 0 ? (
              <p className="px-6 py-8 text-sm text-warm-white/30 font-sans text-center">No orders today</p>
            ) : (
              <table className="w-full text-sm font-sans">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="text-left px-6 py-3 text-[11px] text-warm-white/30 tracking-widest uppercase font-normal">Table</th>
                    <th className="text-left px-6 py-3 text-[11px] text-warm-white/30 tracking-widest uppercase font-normal">Items</th>
                    <th className="text-left px-6 py-3 text-[11px] text-warm-white/30 tracking-widest uppercase font-normal">Time</th>
                    <th className="text-left px-6 py-3 text-[11px] text-warm-white/30 tracking-widest uppercase font-normal">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map(order => (
                    <tr key={order.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                      <td className="px-6 py-3 text-warm-white/80">Table {order.table_number}</td>
                      <td className="px-6 py-3 text-warm-white/50">{order.order_items?.length ?? 0} item(s)</td>
                      <td className="px-6 py-3 text-warm-white/40">{formatTime(order.created_at)}</td>
                      <td className="px-6 py-3"><StatusBadge status={order.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </GlassCard>

          {/* Recent Bookings */}
          <GlassCard className="p-0 overflow-hidden">
            <div className="px-6 py-4 border-b border-gold/10">
              <h3 className="font-serif text-lg font-light text-warm-white">Today's Bookings</h3>
            </div>
            {bookingsLoading ? (
              <div className="p-6"><CardSkeleton /></div>
            ) : recentBookings.length === 0 ? (
              <p className="px-6 py-8 text-sm text-warm-white/30 font-sans text-center">No bookings today</p>
            ) : (
              <table className="w-full text-sm font-sans">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="text-left px-6 py-3 text-[11px] text-warm-white/30 tracking-widest uppercase font-normal">Guest</th>
                    <th className="text-left px-6 py-3 text-[11px] text-warm-white/30 tracking-widest uppercase font-normal">Party</th>
                    <th className="text-left px-6 py-3 text-[11px] text-warm-white/30 tracking-widest uppercase font-normal">Time</th>
                    <th className="text-left px-6 py-3 text-[11px] text-warm-white/30 tracking-widest uppercase font-normal">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map(booking => (
                    <tr key={booking.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                      <td className="px-6 py-3 text-warm-white/80">{booking.name}</td>
                      <td className="px-6 py-3 text-warm-white/50">{booking.party_size} guests</td>
                      <td className="px-6 py-3 text-warm-white/40">{booking.time}</td>
                      <td className="px-6 py-3"><StatusBadge status={booking.status} type="booking" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </GlassCard>
        </div>
      </main>
    </div>
  )
}

function OrderIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
    </svg>
  )
}
function RevenueIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}
function BookingIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    </svg>
  )
}
function PendingIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}
