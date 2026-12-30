import { Link } from 'react-router-dom'
import { Button, Card, EmptyState } from '../ui'
import { StockStatusBadge } from '../inventory'

export default function LowStockAlerts({ items = [] }) {
  return (
    <Card
      title="Low Stock Alerts"
      subtitle="Active products at or below reorder level"
      action={
        <Link to="/inventory?status=LOW_STOCK">
          <Button variant="outline" size="sm">
            View Inventory
          </Button>
        </Link>
      }
    >
      {items.length === 0 ? (
        <EmptyState
          title="No low-stock alerts"
          description="All active products are currently above their reorder levels."
        />
      ) : (
        <div className="space-y-3">
          {items.slice(0, 5).map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-border"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink truncate">{item.name}</p>
                <p className="text-xs text-muted">
                  {item.sku} · Stock: <span className="tabular-nums font-medium">{item.current_stock} {item.unit}</span> / Reorder:{' '}
                  <span className="tabular-nums">{item.reorder_level}</span>
                </p>
              </div>
              <StockStatusBadge status={item.stock_status} />
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
