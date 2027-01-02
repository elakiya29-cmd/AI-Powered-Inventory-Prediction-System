import { Alert, Card, Skeleton } from '../ui'
import DataQualityBadge from './DataQualityBadge'

export default function HistoricalDataSummary({ summary, loading, error }) {
  if (loading) {
    return (
      <Card title="Historical Data Summary">
        <div className="space-y-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-full" />
        </div>
      </Card>
    )
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>
  }

  if (!summary) return null

  return (
    <Card
      title={`${summary.product_name} (${summary.sku})`}
      subtitle={`Observation window: ${summary.historical_start_date} to ${summary.historical_end_date}`}
      action={<DataQualityBadge quality={summary.data_quality} />}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 border border-border">
            <p className="text-muted">Current Stock</p>
            <p className="text-sm font-bold text-ink tabular-nums mt-0.5">
              {summary.current_stock} {summary.unit}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-border">
            <p className="text-muted">Reorder Level</p>
            <p className="text-sm font-bold text-ink tabular-nums mt-0.5">
              {summary.reorder_level} {summary.unit}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-border">
            <p className="text-muted">Observed Days</p>
            <p className="text-sm font-bold text-ink tabular-nums mt-0.5">
              {summary.observed_days}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-border">
            <p className="text-muted">Days With Sales</p>
            <p className="text-sm font-bold text-ink tabular-nums mt-0.5">
              {summary.sales_observation_days}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-border">
            <p className="text-muted">Total Sold</p>
            <p className="text-sm font-bold text-ink tabular-nums mt-0.5">
              {summary.total_quantity_sold} {summary.unit}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-border">
            <p className="text-muted">Avg Daily Sales</p>
            <p className="text-sm font-bold text-ink tabular-nums mt-0.5">
              {summary.average_daily_sales} {summary.unit}
            </p>
          </div>
        </div>

        {summary.data_quality === 'INSUFFICIENT_DATA' && (
          <Alert variant="warning" title="Insufficient Historical Sales Data">
            {summary.data_quality_reason} Record more completed sales across at least 3 distinct
            days over 7+ observed days before generating an AI forecast.
          </Alert>
        )}
      </div>
    </Card>
  )
}
