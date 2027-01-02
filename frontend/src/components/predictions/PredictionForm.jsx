import { Sparkles } from 'lucide-react'
import { Button, Card, Input, Select } from '../ui'

export default function PredictionForm({
  products = [],
  productId,
  onProductChange,
  historicalWindow,
  onHistoricalWindowChange,
  forecastDays,
  onForecastDaysChange,
  safetyStock,
  onSafetyStockChange,
  leadTime,
  onLeadTimeChange,
  canGenerate,
  generating,
  onGenerate,
}) {
  return (
    <Card
      title="Forecast Configuration"
      subtitle="Select an active product and planning assumptions for Gemini AI estimation."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Select
          label="Select Product"
          value={productId}
          onChange={(e) => onProductChange(e.target.value)}
          placeholder="Choose a product"
          options={products.map((p) => ({
            value: p.id,
            label: `${p.name} (${p.sku})`,
          }))}
        />

        <Select
          label="Historical Window"
          value={String(historicalWindow)}
          onChange={(e) => onHistoricalWindowChange(Number(e.target.value))}
          placeholder=""
          options={[
            { value: '30', label: 'Last 30 days' },
            { value: '60', label: 'Last 60 days' },
            { value: '90', label: 'Last 90 days' },
          ]}
        />

        <Select
          label="Forecast Period"
          value={String(forecastDays)}
          onChange={(e) => onForecastDaysChange(Number(e.target.value))}
          placeholder=""
          options={[
            { value: '7', label: 'Next 7 days' },
            { value: '14', label: 'Next 14 days' },
            { value: '30', label: 'Next 30 days' },
          ]}
        />

        <Input
          label="Safety Stock (Assumption)"
          type="number"
          min="0"
          step="1"
          value={safetyStock}
          onChange={(e) => onSafetyStockChange(e.target.value)}
        />

        <Input
          label="Lead Time Days (Assumption)"
          type="number"
          min="1"
          max={forecastDays}
          step="1"
          value={leadTime}
          onChange={(e) => onLeadTimeChange(e.target.value)}
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border">
        <p className="text-xs text-muted">
          Safety stock defaults to the product&apos;s reorder level; lead time defaults to 3 days.
        </p>
        <Button
          onClick={onGenerate}
          loading={generating}
          disabled={!canGenerate || generating}
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          Generate AI Prediction
        </Button>
      </div>
    </Card>
  )
}
