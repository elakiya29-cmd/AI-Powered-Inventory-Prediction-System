import { TrendingUp, TrendingDown } from 'lucide-react'

export default function StatCard({
  label,
  value,
  trend,
  trendDirection = 'up',
  icon: Icon,
}) {
  const isUp = trendDirection === 'up'

  return (
    <div className="bg-surface border border-border rounded-xl p-5 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted">{label}</span>
        {Icon && (
          <span className="p-2 rounded-lg bg-indigo-50 text-primary">
            <Icon className="w-4 h-4" aria-hidden="true" />
          </span>
        )}
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span className="text-2xl font-bold tracking-tight text-ink tabular-nums">
          {value}
        </span>
        {trend && (
          <span
            className={`inline-flex items-center gap-1 text-xs font-medium ${
              isUp ? 'text-success' : 'text-danger'
            }`}
          >
            {isUp ? (
              <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {trend}
          </span>
        )}
      </div>
    </div>
  )
}
