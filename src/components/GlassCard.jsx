import { cn } from '../lib/utils'

export default function GlassCard({ children, className, onClick }) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'glass-card p-6 animate-fade-in',
        onClick && 'cursor-pointer gold-border-hover',
        className
      )}
    >
      {children}
    </div>
  )
}
