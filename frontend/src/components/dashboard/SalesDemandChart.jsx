import { useState } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { Card } from '../ui'
import { SALES_DEMAND_SERIES } from '../../data/dashboardMockData'
import {
  CHART_AXIS_PROPS,
  CHART_COLORS,
  CHART_GRID_PROPS,
  CHART_LEGEND_STYLE,
  CHART_TOOLTIP_STYLE,
} from '../../utils/chartTheme'

const TIME_RANGES = [
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: '90d', label: 'Last 90 days' },
]

export default function SalesDemandChart() {
  const [range, setRange] = useState('30d')
  const data = SALES_DEMAND_SERIES[range] || SALES_DEMAND_SERIES['30d']

  return (
    <Card
      title="Sales & Demand Overview (Illustrative Sample Data)"
      subtitle="Historical sales illustration vs. illustrative demand forecast"
      action={
        <div className="inline-flex rounded-lg border border-border bg-slate-50 p-0.5">
          {TIME_RANGES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRange(item.id)}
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
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <CartesianGrid {...CHART_GRID_PROPS} />
            <XAxis dataKey="label" {...CHART_AXIS_PROPS} />
            <YAxis {...CHART_AXIS_PROPS} />
            <Tooltip {...CHART_TOOLTIP_STYLE} />
            <Legend {...CHART_LEGEND_STYLE} />
            <Area
              type="monotone"
              dataKey="sales"
              name="Historical Sales (Sample)"
              stroke={CHART_COLORS.primary}
              fill={CHART_COLORS.primary}
              fillOpacity={0.12}
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="forecast"
              name="Demand Forecast (Sample)"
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
  )
}
