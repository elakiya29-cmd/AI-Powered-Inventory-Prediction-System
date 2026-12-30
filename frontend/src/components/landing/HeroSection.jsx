import { ArrowRight, Sparkles } from 'lucide-react'
import { Button } from '../ui'
import { Container } from '../../layouts'
import DashboardPreview from './DashboardPreview'

export default function HeroSection({ onGetStarted }) {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-background pt-14 pb-20 sm:pt-20 sm:pb-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[42rem] h-[22rem] rounded-full bg-indigo-100/60 blur-3xl"
      />

      <Container className="relative space-y-12">
        <div className="max-w-3xl mx-auto text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-primary">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            AI-Powered Inventory Management
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-ink leading-tight">
            Smarter Inventory. Better Business.
          </h1>

          <p className="text-base sm:text-lg text-muted max-w-2xl mx-auto">
            Predict demand, optimize stock levels and make smarter inventory decisions with
            AI-powered insights.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Button
              size="lg"
              onClick={() => onGetStarted?.('Get Started')}
              className="w-full sm:w-auto"
            >
              Get Started
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
            <a
              href="#features"
              className="w-full sm:w-auto inline-flex items-center justify-center h-11 px-5 text-sm font-medium rounded-lg border border-border bg-surface text-ink hover:bg-slate-50 transition-colors"
            >
              Explore Features
            </a>
          </div>
        </div>

        <DashboardPreview />
      </Container>
    </section>
  )
}
