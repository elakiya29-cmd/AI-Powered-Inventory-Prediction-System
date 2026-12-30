import { ArrowRight } from 'lucide-react'
import { Container } from '../../layouts'

export default function CTASection({ onGetStarted }) {
  return (
    <section className="py-16 sm:py-20 bg-background border-t border-border">
      <Container>
        <div className="rounded-2xl bg-primary px-6 py-12 sm:px-12 sm:py-16 text-center text-white shadow-[var(--shadow-popover)]">
          <div className="max-w-2xl mx-auto space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Take Control of Your Inventory
            </h2>
            <p className="text-sm sm:text-base text-indigo-100">
              Plan smarter, manage stock efficiently and prepare your business for future demand.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onGetStarted?.('Get Started with StockPilot AI')}
                className="inline-flex items-center justify-center gap-2 h-11 px-6 text-sm font-semibold rounded-lg bg-white text-primary hover:bg-indigo-50 transition-colors cursor-pointer"
              >
                Get Started with StockPilot AI
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
