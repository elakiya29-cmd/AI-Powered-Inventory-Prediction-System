import { Sparkles, TrendingUp, RefreshCw } from 'lucide-react'
import { Alert, Badge, Card } from '../ui'

export default function AIInsights() {
  return (
    <Card
      title="AI-Powered Inventory Insights"
      subtitle="Google Gemini-powered forecasting preview"
      action={<Badge variant="primary">Stage 9 Preview</Badge>}
    >
      <div className="space-y-4">
        <p className="text-sm text-muted leading-relaxed">
          Google Gemini will analyze your structured product catalog and historical sales
          records to estimate upcoming demand and suggest timely reorders.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-border space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink">
              <TrendingUp className="w-4 h-4 text-primary" aria-hidden="true" />
              Demand Prediction Preview
            </div>
            <p className="text-xs text-muted">
              Illustrative weekly demand estimates will appear here once connected.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-border space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink">
              <RefreshCw className="w-4 h-4 text-primary" aria-hidden="true" />
              Reorder Recommendation Preview
            </div>
            <p className="text-xs text-muted">
              Suggested restock quantities will be generated from stock thresholds.
            </p>
          </div>
        </div>

        <Alert variant="info" title="AI Forecasting Availability">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            AI forecasting will be available after Stage 9 Gemini AI integration. Forecasts are
            estimates only.
          </span>
        </Alert>
      </div>
    </Card>
  )
}
