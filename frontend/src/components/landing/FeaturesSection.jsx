import {
  BrainCircuit,
  Boxes,
  RefreshCw,
  BellRing,
  ShoppingCart,
  BarChart3,
} from 'lucide-react'
import { Container, ResponsiveGrid } from '../../layouts'

const FEATURES = [
  {
    icon: BrainCircuit,
    title: 'AI Demand Prediction',
    description:
      'Planned capability to estimate future product demand using structured sales and stock history.',
  },
  {
    icon: Boxes,
    title: 'Real-Time Inventory Tracking',
    description:
      'Planned capability to monitor available units, stock movements, and item statuses in one place.',
  },
  {
    icon: RefreshCw,
    title: 'Smart Reorder Recommendations',
    description:
      'Planned capability to suggest timely restock quantities before items reach critical thresholds.',
  },
  {
    icon: BellRing,
    title: 'Low-Stock Alerts',
    description:
      'Planned capability to highlight items approaching minimum stock levels for faster action.',
  },
  {
    icon: ShoppingCart,
    title: 'Sales Management',
    description:
      'Planned capability to record daily sales transactions and automatically keep stock counts aligned.',
  },
  {
    icon: BarChart3,
    title: 'Reports and Analytics',
    description:
      'Planned capability to visualize inventory health, movement trends, and reorder summaries.',
  },
]

export default function FeaturesSection() {
  return (
    <section id="features" className="py-16 sm:py-24 bg-surface border-t border-border">
      <Container className="space-y-12">
        <div className="max-w-2xl mx-auto text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Planned Capabilities
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Everything You Need to Manage Inventory Smarter
          </h2>
          <p className="text-sm sm:text-base text-muted">
            Designed as a modular, AI-assisted inventory platform built for clarity and speed.
          </p>
        </div>

        <ResponsiveGrid cols={3}>
          {FEATURES.map((feature) => {
            const Icon = feature.icon
            return (
              <div
                key={feature.title}
                className="group p-6 bg-background border border-border rounded-2xl transition-all duration-200 hover:bg-surface hover:border-indigo-200 hover:shadow-[var(--shadow-card)]"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-primary flex items-center justify-center mb-4 transition-colors group-hover:bg-primary group-hover:text-white">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-ink">{feature.title}</h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </ResponsiveGrid>
      </Container>
    </section>
  )
}
