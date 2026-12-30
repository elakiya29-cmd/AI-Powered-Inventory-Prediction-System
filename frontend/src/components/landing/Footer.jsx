import BrandLogo from '../BrandLogo'
import { Container } from '../../layouts'

export default function Footer() {
  return (
    <footer className="bg-surface border-t border-border py-12">
      <Container>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-border">
          <div className="space-y-3">
            <BrandLogo />
            <p className="text-xs text-muted leading-relaxed max-w-xs">
              AI-Based Smart Inventory Prediction System for structured stock tracking and
              demand estimation.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink">
              Quick Links
            </h3>
            <ul className="space-y-2 text-xs text-muted">
              <li><a href="#home" className="hover:text-ink transition-colors">Home</a></li>
              <li><a href="#features" className="hover:text-ink transition-colors">Features</a></li>
              <li><a href="#how-it-works" className="hover:text-ink transition-colors">How It Works</a></li>
              <li><a href="#about" className="hover:text-ink transition-colors">About</a></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink">
              Planned Features
            </h3>
            <ul className="space-y-2 text-xs text-muted">
              <li>AI Demand Prediction</li>
              <li>Real-Time Stock Tracking</li>
              <li>Smart Reorder Alerts</li>
              <li>Reports & Analytics</li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink">
              Technology Stack
            </h3>
            <ul className="space-y-2 text-xs text-muted">
              <li>React + Vite + Tailwind CSS</li>
              <li>Python FastAPI</li>
              <li>MongoDB Atlas</li>
              <li>Google Gemini API</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted">
          <p>&copy; {new Date().getFullYear()} StockPilot AI. Final-Year B.Sc Computer Science Project.</p>
          <p>Stage 3 — Landing Page</p>
        </div>
      </Container>
    </footer>
  )
}
