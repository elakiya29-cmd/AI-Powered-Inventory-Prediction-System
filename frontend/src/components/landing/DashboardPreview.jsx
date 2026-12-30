import { Package, Boxes, AlertTriangle, TrendingUp } from 'lucide-react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { Badge, Card } from '../ui'
import {
  CHART_AXIS_PROPS,
  CHART_COLORS,
  CHART_GRID_PROPS,
  CHART_TOOLTIP_STYLE,
} from '../../utils/chartTheme'

const SAMPLE_FORECAST = [
  { week: 'W1', actual: 180, predicted: 190 },
  { week: 'W2', actual: 210, predicted: 215 },
  { week: 'W3', actual: 195, predicted: 205 },
  { week: 'W4', actual: 245, predicted: 250 },
  { week: 'W5', actual: 270, predicted: 280 },
]

const SAMPLE_REORDERS = [
  { sku: 'SKU-102 · Thermal Labels', qty: '+150 units', status: 'low_stock' },
  { sku: 'SKU-105 · Receipt Printer', qty: '+25 units', status: 'reorder_required' },
]

export default function DashboardPreview() {
  return (
    <div className="bg-surface border border-border rounded-2xl shadow-[var(--shadow-popover)] p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
        <div>
          <p className="text-sm font-semibold text-ink">Inventory Overview</p>
          <p className="text-xs text-muted">Illustrative sample data preview</p>
        </div>
        <Badge variant="primary">Sample Data</Badge>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-50 border border-border">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Total Products</span>
            <Package className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-lg font-bold text-ink tabular-nums">128</p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-border">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Available Stock</span>
            <Boxes className="w-3.5 h-3.5 text-success" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-lg font-bold text-ink tabular-nums">4,820</p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-border">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Low-Stock Alerts</span>
            <AlertTriangle className="w-3.5 h-3.5 text-warning" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-lg font-bold text-ink tabular-nums">6</p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-border">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Predicted Demand</span>
            <TrendingUp className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-lg font-bold text-ink tabular-nums">320 units</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card
          title="Demand Forecast (Sample)"
          subtitle="Weekly units estimate"
          className="lg:col-span-2"
          padding="p-4"
        >
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={SAMPLE_FORECAST}>
                <CartesianGrid {...CHART_GRID_PROPS} />
                <XAxis dataKey="week" {...CHART_AXIS_PROPS} />
                <YAxis {...CHART_AXIS_PROPS} />
                <Tooltip {...CHART_TOOLTIP_STYLE} />
                <Area
                  type="monotone"
                  dataKey="actual"
                  stroke={CHART_COLORS.primary}
                  fill={CHART_COLORS.primary}
                  fillOpacity={0.12}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="predicted"
                  stroke={CHART_COLORS.secondary}
                  fill={CHART_COLORS.secondary}
                  fillOpacity={0.08}
                  strokeWidth={2}
                  strokeDasharray="4 4"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Reorder Suggestions" subtitle="Sample recommendations" padding="p-4">
          <div className="space-y-3">
            {SAMPLE_REORDERS.map((item) => (
              <div
                key={item.sku}
                className="p-3 rounded-lg bg-slate-50 border border-border space-y-1.5"
              >
                <p className="text-xs font-medium text-ink">{item.sku}</p>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-primary tabular-nums">
                    {item.qty}
                  </span>
                  <Badge status={item.status} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
