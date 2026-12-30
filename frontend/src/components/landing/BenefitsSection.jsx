import { CheckCircle2, Layers, ArrowUpRight } from 'lucide-react'
import { Container } from '../../layouts'
import { Badge, ProgressBar } from '../ui'

const BENEFITS = [
  'Reduce stock shortages',
  'Avoid overstocking',
  'Improve inventory planning',
  'Save time',
  'Simplify stock management',
  'Support data-driven decisions',
]

export default function BenefitsSection() {
  return (
    <section className="py-16 sm:py-24 bg-surface border-t border-border">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div className="space-y-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Intended Benefits
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Built to Keep Stock Balanced and Decisions Clear
            </h2>
            <p className="text-sm sm:text-base text-muted leading-relaxed">
              StockPilot AI brings structured inventory tracking and AI-assisted demand
              estimation together so teams can plan ahead without guesswork.
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-center gap-2.5 text-sm text-ink">
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-6 bg-background border border-border rounded-2xl shadow-[var(--shadow-card)] space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-lg bg-indigo-50 text-primary">
                  <Layers className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">Stock Health Snapshot</p>
                  <p className="text-xs text-muted">Illustrative layout preview</p>
                </div>
              </div>
              <Badge status="in_stock" />
            </div>

            <div className="space-y-4">
              <ProgressBar label="Optimal Stock Coverage (Sample)" value={76} tone="primary" />
              <ProgressBar label="Reorder Threshold Buffer (Sample)" value={48} tone="warning" />
            </div>

            <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-muted">
              <span>Structured for MongoDB Atlas + FastAPI</span>
              <span className="inline-flex items-center gap-1 text-primary font-medium">
                Planned workflow <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
