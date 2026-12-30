import { Sparkles, TrendingUp, RefreshCw, Lightbulb } from 'lucide-react'
import { Container, ResponsiveGrid } from '../../layouts'
import { Alert } from '../ui'

const AI_HIGHLIGHTS = [
  {
    icon: TrendingUp,
    title: 'Demand Forecasting',
    description: 'Estimates upcoming product demand from structured historical sales.',
  },
  {
    icon: Sparkles,
    title: 'Sales Trend Analysis',
    description: 'Identifies directional shifts in item movement across time periods.',
  },
  {
    icon: RefreshCw,
    title: 'Smart Reorder Suggestions',
    description: 'Recommends practical restock quantities based on current stock levels.',
  },
  {
    icon: Lightbulb,
    title: 'AI-Assisted Decision-Making',
    description: 'Provides clear reasoning to support human inventory planning.',
  },
]

export default function AISection() {
  return (
    <section className="py-16 sm:py-24 bg-background border-t border-border">
      <Container className="space-y-10">
        <div className="max-w-2xl mx-auto text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            AI Technology
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Intelligent Insights Powered by Google Gemini
          </h2>
          <p className="text-sm sm:text-base text-muted leading-relaxed">
            The planned Google Gemini integration will analyze structured product information
            and historical sales data to estimate future demand—without custom ML model training.
          </p>
        </div>

        <ResponsiveGrid cols={4}>
          {AI_HIGHLIGHTS.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="p-5 bg-surface border border-border rounded-2xl shadow-[var(--shadow-card)] space-y-3"
              >
                <div className="w-9 h-9 rounded-lg bg-indigo-50 text-primary flex items-center justify-center">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                <p className="text-xs text-muted leading-relaxed">{item.description}</p>
              </div>
            )
          })}
        </ResponsiveGrid>

        <div className="max-w-2xl mx-auto">
          <Alert variant="info" title="Note on AI Forecasts">
            All AI-generated demand forecasts and reorder suggestions are estimates intended to
            assist inventory planning and do not guarantee future sales outcomes.
          </Alert>
        </div>
      </Container>
    </section>
  )
}
