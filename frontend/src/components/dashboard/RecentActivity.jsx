import { ArrowDownLeft, ArrowUpRight, SlidersHorizontal } from 'lucide-react'
import { Card, EmptyState } from '../ui'

const MOVEMENT_ICONS = {
  STOCK_IN: ArrowDownLeft,
  STOCK_OUT: ArrowUpRight,
  ADJUSTMENT: SlidersHorizontal,
}

export default function RecentActivity({ movements = [] }) {
  return (
    <Card
      title="Recent Activity"
      subtitle="Latest stock movements"
    >
      {movements.length === 0 ? (
        <EmptyState
          title="No recent stock movements"
          description="Record Stock In, Stock Out, or Adjustments in Inventory Management."
        />
      ) : (
        <div className="space-y-4">
          {movements.slice(0, 5).map((m) => {
            const Icon = MOVEMENT_ICONS[m.movement_type] || SlidersHorizontal
            const delta = m.quantity_after - m.quantity_before
            return (
              <div key={m.id} className="flex items-start gap-3">
                <span className="p-2 rounded-lg bg-indigo-50 text-primary shrink-0">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-ink truncate">
                      {m.product_name} ({delta > 0 ? `+${delta}` : delta})
                    </p>
                    <span className="text-xs text-muted whitespace-nowrap">
                      {new Date(m.created_at).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <p className="text-xs text-muted mt-0.5">
                    {m.movement_type.replace('_', ' ')} · {m.reason} ({m.quantity_before} → {m.quantity_after})
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}
