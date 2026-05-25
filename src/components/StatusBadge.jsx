import { cn } from '../lib/utils'

const orderStyles = {
  pending: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
  preparing: 'bg-blue-500/15 text-blue-400 border-blue-500/25',
  served: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
}

const bookingStyles = {
  pending: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
  confirmed: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
  cancelled: 'bg-rose/15 text-rose border-rose/25',
}

const labels = {
  pending: 'Pending',
  preparing: 'Preparing',
  served: 'Served',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
}

export default function StatusBadge({ status, type = 'order', className }) {
  const styles = type === 'booking' ? bookingStyles : orderStyles
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border tracking-wide',
        styles[status] ?? 'bg-surface-2 text-warm-white/50 border-white/10',
        className
      )}
    >
      {labels[status] ?? status}
    </span>
  )
}
