import { Link } from 'react-router-dom'
import { Alert, Button, Card } from '../ui'
import StockoutRiskBadge from './StockoutRiskBadge'

export default function ReorderRecommendations({ prediction }) {
  if (!prediction) return null

  const needsReview =
    prediction.current_stock_snapshot <= prediction.reorder_trigger ||
    prediction.suggested_reorder_quantity > 0

  return (
    <Card
      title="Smart Reorder Recommendation"
      subtitle="Rule-based replenishment planning (assumes no incoming purchase orders)"
      action={
        <Link to="/inventory">
          <Button variant="outline" size="sm">
            View Inventory
          </Button>
        </Link>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 border border-border">
            <p className="text-muted">Suggested Reorder</p>
            <p className="text-sm font-bold text-primary tabular-nums mt-0.5">
              {prediction.suggested_reorder_quantity} {prediction.unit}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-border">
            <p className="text-muted">Reorder Trigger</p>
            <p className="text-sm font-bold text-ink tabular-nums mt-0.5">
              {prediction.reorder_trigger} {prediction.unit}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-border">
            <p className="text-muted">Est. Stockout Date</p>
            <p className="text-sm font-bold text-ink mt-0.5">
              {prediction.estimated_stockout_date || 'None in horizon'}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-border">
            <p className="text-muted">Rule-Based Risk</p>
            <div className="mt-1">
              <StockoutRiskBadge risk={prediction.stockout_risk} />
            </div>
          </div>
        </div>

        <Alert variant={needsReview ? 'warning' : 'success'}>
          {needsReview
            ? 'Review replenishment now. Current stock is at or below the calculated reorder trigger.'
            : 'Current stock may be sufficient for the selected forecast period.'}
        </Alert>
      </div>
    </Card>
  )
}
