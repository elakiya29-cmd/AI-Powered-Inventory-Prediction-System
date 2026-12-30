export default function Card({
  title,
  subtitle,
  action,
  children,
  className = '',
  padding = 'p-5',
}) {
  return (
    <div
      className={`bg-surface border border-border rounded-xl shadow-[var(--shadow-card)] ${className}`}
    >
      {(title || subtitle || action) && (
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-border">
          <div>
            {title && <h3 className="text-base font-semibold text-ink">{title}</h3>}
            {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={padding}>{children}</div>
    </div>
  )
}
