import { Boxes, Sparkles } from 'lucide-react'

export default function BrandLogo({ showTagline = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-primary text-white shadow-xs">
        <Boxes className="w-5 h-5" aria-hidden="true" />
        <Sparkles
          className="w-3 h-3 text-indigo-200 absolute -top-1 -right-1"
          aria-hidden="true"
        />
      </div>
      <div className="leading-tight">
        <span className="text-base font-bold tracking-tight text-ink">
          StockPilot <span className="text-primary">AI</span>
        </span>
        {showTagline && (
          <p className="text-[11px] text-muted font-medium">
            Smart Inventory Prediction
          </p>
        )}
      </div>
    </div>
  )
}
