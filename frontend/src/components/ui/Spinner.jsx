import { Loader2 } from 'lucide-react'

const SIZES = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
}

export default function Spinner({ size = 'md', label = 'Loading...', className = '' }) {
  return (
    <span role="status" className={`inline-flex items-center gap-2 text-muted ${className}`}>
      <Loader2 className={`animate-spin text-primary ${SIZES[size] || SIZES.md}`} aria-hidden="true" />
      {label && <span className="text-xs font-medium">{label}</span>}
    </span>
  )
}
