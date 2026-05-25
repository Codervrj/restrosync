import { cn } from '../lib/utils'

export default function PageHeader({ title, subtitle, actions, className }) {
  return (
    <div className={cn('flex items-start justify-between mb-8', className)}>
      <div>
        <h1 className="font-serif text-3xl font-light text-warm-white tracking-wide">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-warm-white/45 font-sans">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  )
}
