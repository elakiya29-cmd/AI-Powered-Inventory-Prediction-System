const BADGE_VARIANTS = {
  default: 'bg-slate-100 text-slate-700 border-slate-200',
  primary: 'bg-indigo-50 text-primary border-indigo-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-red-50 text-red-700 border-red-200',
}

export const INVENTORY_STATUS_MAP = {
  in_stock: { label: 'In Stock', variant: 'success' },
  low_stock: { label: 'Low Stock', variant: 'warning' },
  out_of_stock: { label: 'Out of Stock', variant: 'danger' },
  overstock: { label: 'Overstock', variant: 'primary' },
  reorder_required: { label: 'Reorder Required', variant: 'danger' },
}

export default function Badge({
  children,
  variant = 'default',
  status,
  className = '',
}) {
  const statusConfig = status ? INVENTORY_STATUS_MAP[status] : null
  const resolvedVariant = statusConfig?.variant || variant
  const resolvedLabel = statusConfig?.label || children

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full border ${
        BADGE_VARIANTS[resolvedVariant] || BADGE_VARIANTS.default
      } ${className}`}
    >
      <span
        className="w-1.5 h-1.5 rounded-full bg-current opacity-80"
        aria-hidden="true"
      />
      {resolvedLabel}
    </span>
  )
}
