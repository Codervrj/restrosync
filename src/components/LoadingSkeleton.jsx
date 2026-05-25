import { cn } from '../lib/utils'

export default function LoadingSkeleton({ className, lines = 3 }) {
  return (
    <div className={cn('space-y-3', className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={cn(
            'h-4 rounded shimmer-bg',
            i === 0 && 'w-3/4',
            i === 1 && 'w-full',
            i === 2 && 'w-5/6',
          )}
        />
      ))}
    </div>
  )
}

export function CardSkeleton({ className }) {
  return (
    <div className={cn('glass-card p-6 space-y-4 animate-fade-in', className)}>
      <div className="h-5 w-1/2 rounded shimmer-bg" />
      <div className="space-y-2">
        <div className="h-3 w-full rounded shimmer-bg" />
        <div className="h-3 w-4/5 rounded shimmer-bg" />
        <div className="h-3 w-3/4 rounded shimmer-bg" />
      </div>
    </div>
  )
}
