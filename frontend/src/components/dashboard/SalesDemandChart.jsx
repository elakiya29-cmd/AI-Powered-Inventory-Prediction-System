import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { Alert, Card } from '../ui'
import {
  CHART_AXIS_PROPS,
  CHART_COLORS,
  CHART_GRID_PROPS,
  CHART_TOOLTIP_STYLE,
} from '../../utils/chartTheme'

const TIME_RANGES = [
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: '90d', label: 'Last 90 days' },
]

export default function SalesDemandChart({ chart, range, onRangeChange }) {
  const points = chart?.points || []

  return (
    <Card
      title="Historical Sales"
      subtitle={`Completed sales revenue (${chart?.timezone || 'Asia/Kolkata'})`}
      action={
        <div className="inline-flex rounded-lg border border-border bg-slate-50 p-0.5">
          {TIME_RANGES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onRangeChange?.(item.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                range === item.id
                  ? 'bg-surface text-primary shadow-2xs'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="space-y-4">
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={points}>
              <CartesianGrid {...CHART_GRID_PROPS} />
              <XAxis dataKey="date" {...CHART_AXIS_PROPS} />
              <YAxis {...CHART_AXIS_PROPS} />
              <Tooltip {...CHART_TOOLTIP_STYLE} />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue (₹)"
                stroke={CHART_COLORS.primary}
                fill={CHART_COLORS.primary}
                fillOpacity={0.12}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <Alert variant="info">
          AI demand forecasting will be available after Stage 9 - Gemini AI integration.
        </Alert>
      </div>
    </Card>
  )
}
