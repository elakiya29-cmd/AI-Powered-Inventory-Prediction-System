import { PackagePlus, RefreshCw, ShoppingCart, AlertTriangle } from 'lucide-react'
import { Card } from '../ui'
import { RECENT_ACTIVITY } from '../../data/dashboardMockData'

const ACTIVITY_ICONS = {
  product: PackagePlus,
  stock: RefreshCw,
  sale: ShoppingCart,
  warning: AlertTriangle,
}

export default function RecentActivity() {
  return (
    <Card
      title="Recent Activity (Illustrative)"
      subtitle="Sample timeline preview"
    >
      <div className="space-y-4">
        {RECENT_ACTIVITY.map((act) => {
          const Icon = ACTIVITY_ICONS[act.type] || PackagePlus
          return (
            <div key={act.id} className="flex items-start gap-3">
              <span className="p-2 rounded-lg bg-indigo-50 text-primary shrink-0">
                <Icon className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-ink truncate">{act.title}</p>
                  <span className="text-xs text-muted whitespace-nowrap">{act.time}</span>
                </div>
                <p className="text-xs text-muted mt-0.5">{act.description}</p>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
