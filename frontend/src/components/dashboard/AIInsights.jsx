import { Link } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { Badge, Button, Card, EmptyState } from '../ui'
import { StockoutRiskBadge } from '../predictions'

export default function AIInsights({ predictionSummary }) {
  const latest = predictionSummary?.latest_prediction

  return (
    <Card
      title="AI-Powered Inventory Insights"
      subtitle="Saved Google Gemini demand estimates"
      action={
        <Link to="/predictions">
          <Button variant="outline" size="sm">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Generate Prediction
          </Button>
        </Link>
      }
    >
      {!latest ? (
        <EmptyState
          title="No AI predictions generated yet."
          description="Select a product in AI Predictions to generate a demand forecast using Google Gemini."
        />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border border-border">
              <p className="text-muted">Forecasted Products</p>
              <p className="text-sm font-bold text-ink tabular-nums mt-0.5">
                {predictionSummary.products_with_forecasts}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-border">
              <p className="text-muted">Shortage Alerts</p>
              <p className="text-sm font-bold text-ink tabular-nums mt-0.5">
                {predictionSummary.products_with_shortage}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-border">
              <p className="text-muted">Needs Reorder</p>
              <p className="text-sm font-bold text-ink tabular-nums mt-0.5">
                {predictionSummary.products_needing_reorder}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-border">
              <p className="text-muted">Latest Forecast</p>
              <p className="text-sm font-bold text-ink mt-0.5">
                {new Date(latest.created_at).toLocaleDateString('en-IN')}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-border flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-ink">{latest.product_name}</p>
                {latest.is_stale && <Badge variant="warning">Stale</Badge>}
              </div>
              <p className="text-xs text-muted">
                Estimated Demand ({latest.forecast_days}d):{' '}
                <span className="font-semibold text-ink tabular-nums">
                  {latest.total_predicted_demand} {latest.unit}
                </span>{' '}
                · Suggested Reorder:{' '}
                <span className="font-semibold text-primary tabular-nums">
                  {latest.suggested_reorder_quantity} {latest.unit}
                </span>
              </p>
            </div>
            <StockoutRiskBadge risk={latest.stockout_risk} />
          </div>
        </div>
      )}
    </Card>
  )
}
