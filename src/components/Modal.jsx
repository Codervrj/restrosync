import { useEffect } from 'react'
import { cn } from '../lib/utils'

export default function Modal({ open, onClose, title, children, className }) {
  useEffect(() => {
    if (!open) return
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-obsidian/80 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div
        className={cn(
          'relative glass-card w-full max-w-lg animate-slide-up p-7 overflow-y-auto max-h-[90vh]',
          className
        )}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-xl font-light text-warm-white tracking-wide">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="text-warm-white/30 hover:text-warm-white/70 transition-colors p-1 -mr-1"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
