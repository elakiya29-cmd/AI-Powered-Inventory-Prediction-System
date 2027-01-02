import { Card, Spinner } from '../ui'

export default function PredictionLoading() {
  return (
    <Card className="border-indigo-200 bg-indigo-50/30">
      <div className="flex flex-col items-center justify-center py-8 text-center space-y-3">
        <Spinner size="lg" label="" />
        <p className="text-sm font-semibold text-ink">Analyzing historical sales data...</p>
        <p className="text-xs text-muted max-w-md">
          Google Gemini is reviewing your product&apos;s completed sales history and stock
          movements to estimate future demand.
        </p>
      </div>
    </Card>
  )
}
