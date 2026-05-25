import { cn } from '../lib/utils'

const variants = {
  primary: 'bg-gold text-obsidian hover:bg-gold-light active:bg-gold-dim',
  outline: 'border border-gold/40 text-gold hover:border-gold hover:bg-gold/10',
  ghost: 'text-gold/70 hover:text-gold hover:bg-gold/10',
  danger: 'bg-rose/20 text-rose border border-rose/30 hover:bg-rose/30',
}

const sizes = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3 text-base',
}

export default function GoldButton({
  children,
  variant = 'primary',
  size = 'md',
  className,
  disabled,
  loading,
  type = 'button',
  onClick,
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-sans font-medium tracking-wide rounded transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gold/40 disabled:opacity-40 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {loading && (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {children}
    </button>
  )
}
