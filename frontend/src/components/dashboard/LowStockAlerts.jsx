import { Badge, Card } from '../ui'
import { LOW_STOCK_ALERTS } from '../../data/dashboardMockData'

export default function LowStockAlerts() {
  return (
    <Card
      title="Low Stock Alerts (Sample)"
      subtitle="Illustrative threshold warnings"
    >
      <div className="space-y-3">
        {LOW_STOCK_ALERTS.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-border"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink truncate">{item.name}</p>
              <p className="text-xs text-muted">
                {item.id} · Stock: <span className="tabular-nums font-medium">{item.current}</span> / Threshold:{' '}
                <span className="tabular-nums">{item.threshold}</span>
              </p>
            </div>
            <Badge status={item.status} />
          </div>
        ))}
      </div>
    </Card>
  )
}
