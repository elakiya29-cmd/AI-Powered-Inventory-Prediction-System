import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { Card } from '../ui'
import {
  CHART_AXIS_PROPS,
  CHART_COLORS,
  CHART_GRID_PROPS,
  CHART_LEGEND_STYLE,
  CHART_TOOLTIP_STYLE,
} from '../../utils/chartTheme'

export default function DemandForecastChart({ dataSummary, prediction }) {
  if (!prediction) return null

  const histPoints = (dataSummary?.daily_history || []).slice(-14).map((d) => ({
    date: d.date,
    actual: d.quantity_sold,
    predicted: null,
    baseline: null,
  }))

  const dailyBaseline = Number(
    (prediction.baseline_predicted_demand / Math.max(1, prediction.forecast_days)).toFixed(2)
  )

  const futurePoints = (prediction.daily_forecast || []).map((d) => ({
    date: d.date,
    actual: null,
    predicted: d.predicted_quantity,
    baseline: dailyBaseline,
  }))

  const combined = [...histPoints, ...futurePoints]

  return (
    <Card
      title="Demand Forecast vs. Historical Sales"
      subtitle={`Solid: Historical Sales · Dashed Indigo: Gemini Estimate (${prediction.unit}) · Dashed Slate: Historical Average Baseline`}
    >
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={combined}>
            <CartesianGrid {...CHART_GRID_PROPS} />
            <XAxis dataKey="date" {...CHART_AXIS_PROPS} />
            <YAxis {...CHART_AXIS_PROPS} />
            <Tooltip {...CHART_TOOLTIP_STYLE} />
            <Legend {...CHART_LEGEND_STYLE} />
            <Line
              type="monotone"
              dataKey="actual"
              name="Historical Sales"
              stroke={CHART_COLORS.primary}
              strokeWidth={2}
              dot={{ r: 2 }}
              connectNulls={false}
            />
            <Line
              type="monotone"
              dataKey="predicted"
              name="Gemini Predicted Demand"
              stroke={CHART_COLORS.secondary}
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ r: 3 }}
              connectNulls={false}
            />
            <Line
              type="monotone"
              dataKey="baseline"
              name="Historical Average Baseline"
              stroke={CHART_COLORS.muted}
              strokeWidth={1.5}
              strokeDasharray="3 3"
              dot={false}
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
