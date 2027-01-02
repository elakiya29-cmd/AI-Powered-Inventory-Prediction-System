import { Boxes, TrendingUp, AlertTriangle, RefreshCw, Clock, Activity } from 'lucide-react'
import { StatCard } from '../ui'
import StockoutRiskBadge from './StockoutRiskBadge'

export default function PredictionStats({ prediction }) {
  if (!prediction) return null
  const avgDaily = (
    prediction.total_predicted_demand / Math.max(1, prediction.forecast_days)
  ).toFixed(1)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted">
          AI Estimate · Generated {new Date(prediction.created_at).toLocaleString('en-IN')} ·{' '}
          Next {prediction.forecast_days} days
        </p>
        <div className="flex items-center gap-2">
          <StockoutRiskBadge risk={prediction.stockout_risk} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          label="Current Stock (Snapshot)"
          value={`${prediction.current_stock_snapshot} ${prediction.unit}`}
          icon={Boxes}
        />
        <StatCard
          label={`Predicted Demand (${prediction.forecast_days}d)`}
          value={`${prediction.total_predicted_demand} ${prediction.unit}`}
          icon={TrendingUp}
        />
        <StatCard
          label="Avg Predicted Daily Demand"
          value={`${avgDaily} ${prediction.unit}/day`}
          icon={Activity}
        />
        <StatCard
          label="Potential Shortage"
          value={`${prediction.potential_shortage} ${prediction.unit}`}
          icon={AlertTriangle}
        />
        <StatCard
          label="Suggested Reorder Qty"
          value={`${prediction.suggested_reorder_quantity} ${prediction.unit}`}
          icon={RefreshCw}
        />
        <StatCard
          label="Estimated Stock Coverage"
          value={
            prediction.estimated_stock_coverage_days !== null
              ? `${prediction.estimated_stock_coverage_days} days`
              : 'N/A (0 demand)'
          }
          icon={Clock}
        />
      </div>
    </div>
  )
}
