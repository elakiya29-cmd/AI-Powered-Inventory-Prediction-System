import { Card, EmptyState } from '../ui'
import { formatINR } from '../products'

export default function TopSellingProducts({ items = [] }) {
  return (
    <Card title="Top Selling Products" subtitle="Ranked by completed sales revenue">
      {items.length === 0 ? (
        <EmptyState
          title="No sales recorded yet"
          description="Record sales in Sales Management to see top-performing products."
        />
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={item.product_id}
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-border"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink truncate">
                  {idx + 1}. {item.product_name}
                </p>
                <p className="text-xs text-muted">
                  {item.sku} · Sold: <span className="tabular-nums font-medium">{item.quantity_sold} {item.unit}</span>
                </p>
              </div>
              <span className="text-sm font-semibold text-ink tabular-nums shrink-0">
                {formatINR(item.revenue)}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
