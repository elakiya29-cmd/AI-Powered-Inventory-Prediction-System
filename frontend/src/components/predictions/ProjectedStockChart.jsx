import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts'
import { Card } from '../ui'
import {
  CHART_AXIS_PROPS,
  CHART_COLORS,
  CHART_GRID_PROPS,
  CHART_TOOLTIP_STYLE,
} from '../../utils/chartTheme'

export default function ProjectedStockChart({ prediction }) {
  if (!prediction) return null

  let running = prediction.current_stock_snapshot
  const points = (prediction.daily_forecast || []).map((d) => {
    running -= d.predicted_quantity
    return {
      date: d.date,
      projected: running,
    }
  })

  return (
    <Card
      title="Projected Remaining Stock (Estimated)"
      subtitle={`Starting stock: ${prediction.current_stock_snapshot} ${prediction.unit} · Reorder trigger: ${prediction.reorder_trigger}`}
    >
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points}>
            <CartesianGrid {...CHART_GRID_PROPS} />
            <XAxis dataKey="date" {...CHART_AXIS_PROPS} />
            <YAxis {...CHART_AXIS_PROPS} />
            <Tooltip {...CHART_TOOLTIP_STYLE} />
            <ReferenceLine y={0} stroke={CHART_COLORS.danger} strokeDasharray="3 3" />
            <ReferenceLine
              y={prediction.reorder_trigger}
              stroke={CHART_COLORS.warning}
              strokeDasharray="4 4"
            />
            <Area
              type="monotone"
              dataKey="projected"
              name={`Estimated Stock (${prediction.unit})`}
              stroke={CHART_COLORS.primary}
              fill={CHART_COLORS.primary}
              fillOpacity={0.12}
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
