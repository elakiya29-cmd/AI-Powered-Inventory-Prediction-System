import { Loader2 } from 'lucide-react'

const VARIANTS = {
  primary:
    'bg-primary text-white hover:bg-primary-hover focus-visible:ring-primary/30 shadow-xs',
  secondary:
    'bg-slate-100 text-ink hover:bg-slate-200 focus-visible:ring-slate-300',
  outline:
    'border border-border bg-surface text-ink hover:bg-slate-50 focus-visible:ring-primary/20',
  ghost: 'text-muted hover:text-ink hover:bg-slate-100 focus-visible:ring-slate-300',
  danger:
    'bg-danger text-white hover:bg-red-700 focus-visible:ring-danger/30 shadow-xs',
}

const SIZES = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-md',
  md: 'h-9 px-4 text-sm gap-2 rounded-lg',
  lg: 'h-11 px-5 text-sm gap-2 rounded-lg',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  const isDisabled = disabled || loading

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  )
}
