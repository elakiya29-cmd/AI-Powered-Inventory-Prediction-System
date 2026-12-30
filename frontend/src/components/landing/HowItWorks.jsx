import { PackagePlus, ClipboardList, Sparkles, LineChart } from 'lucide-react'
import { Container, ResponsiveGrid } from '../../layouts'

const STEPS = [
  {
    step: '01',
    icon: PackagePlus,
    title: 'Add Products',
    description: 'Organize your catalog with SKUs, categories, and reorder thresholds.',
  },
  {
    step: '02',
    icon: ClipboardList,
    title: 'Record Inventory and Sales',
    description: 'Log incoming stock and daily sales to maintain accurate records.',
  },
  {
    step: '03',
    icon: Sparkles,
    title: 'Analyze Data with Gemini AI',
    description: 'Structured product and sales history is prepared for Gemini AI analysis.',
  },
  {
    step: '04',
    icon: LineChart,
    title: 'Get Demand Forecasts and Recommendations',
    description: 'Review estimated demand and suggested reorder actions.',
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-16 sm:py-24 bg-background border-t border-border">
      <Container className="space-y-12">
        <div className="max-w-2xl mx-auto text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Workflow
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            From Inventory Data to Smarter Decisions
          </h2>
        </div>

        <ResponsiveGrid cols={4}>
          {STEPS.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.step}
                className="relative p-6 bg-surface border border-border rounded-2xl shadow-[var(--shadow-card)] space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-primary bg-indigo-50 px-2.5 py-1 rounded-full">
                    Step {item.step}
                  </span>
                  <Icon className="w-5 h-5 text-primary" aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-ink">{item.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{item.description}</p>
              </div>
            )
          })}
        </ResponsiveGrid>
      </Container>
    </section>
  )
}
