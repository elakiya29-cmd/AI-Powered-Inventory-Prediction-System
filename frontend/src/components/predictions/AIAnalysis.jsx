import { Sparkles } from 'lucide-react'
import { Badge, Card } from '../ui'

export default function AIAnalysis({ prediction }) {
  if (!prediction) return null

  return (
    <Card
      title="AI Demand Analysis"
      subtitle={`Powered by Google Gemini (${prediction.model_name})`}
      action={<Badge variant="primary">Trend: {prediction.demand_trend}</Badge>}
    >
      <div className="space-y-4 text-sm">
        <p className="text-ink leading-relaxed">{prediction.analysis_summary}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {prediction.key_factors?.length > 0 && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-border space-y-1.5">
              <p className="font-semibold text-ink">Key Factors</p>
              <ul className="list-disc pl-4 space-y-1 text-muted">
                {prediction.key_factors.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>
          )}

          {prediction.assumptions?.length > 0 && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-border space-y-1.5">
              <p className="font-semibold text-ink">Assumptions</p>
              <ul className="list-disc pl-4 space-y-1 text-muted">
                {prediction.assumptions.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>
          )}

          {prediction.limitations?.length > 0 && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-border space-y-1.5">
              <p className="font-semibold text-ink">Data Limitations</p>
              <ul className="list-disc pl-4 space-y-1 text-muted">
                {prediction.limitations.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ul>
            </div>
          )}

          {prediction.recommendations?.length > 0 && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-border space-y-1.5">
              <p className="font-semibold text-ink">Recommendations</p>
              <ul className="list-disc pl-4 space-y-1 text-muted">
                {prediction.recommendations.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <p className="text-[11px] text-muted flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
          AI-generated demand estimates are for planning support only and do not guarantee future sales.
        </p>
      </div>
    </Card>
  )
}
