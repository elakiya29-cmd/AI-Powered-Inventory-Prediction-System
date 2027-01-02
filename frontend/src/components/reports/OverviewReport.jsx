import { IndianRupee, TrendingUp, Receipt, Wallet, AlertTriangle } from 'lucide-react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { Card, EmptyState, StatCard } from '../ui'
import { formatINR } from '../products'
import {
  CHART_AXIS_PROPS,
  CHART_COLORS,
  CHART_GRID_PROPS,
  CHART_LEGEND_STYLE,
  CHART_TOOLTIP_STYLE,
} from '../../utils/chartTheme'

export default function OverviewReport({ data, trends }) {
  const ov = data?.overview
  const categories = data?.categories || []
  const points = trends?.points || []
  if (!ov) return null

  const revChange = ov.revenue_comparison?.percentage_change
  const revTrend =
    revChange !== null && revChange !== undefined
      ? `${revChange >= 0 ? '+' : ''}${revChange}%`
      : undefined

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          label={`Revenue (${ov.range_label})`}
          value={formatINR(ov.total_revenue)}
          trend={revTrend}
          trendDirection={revChange >= 0 ? 'up' : 'down'}
          icon={IndianRupee}
        />
        <StatCard
          label={`Gross Profit (${ov.range_label})`}
          value={formatINR(ov.gross_profit)}
          icon={TrendingUp}
        />
        <StatCard
          label={`Transactions (${ov.range_label})`}
          value={String(ov.total_transactions)}
          icon={Receipt}
        />
        <StatCard
          label="Inventory Value (Snapshot)"
          value={formatINR(ov.inventory_value)}
          icon={Wallet}
        />
        <StatCard
          label="Low / Out of Stock (Snapshot)"
          value={String(ov.low_stock_count + ov.out_of_stock_count)}
          icon={AlertTriangle}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Revenue vs. Cost Trend" subtitle={`${ov.range_label} (${trends?.timezone || 'Asia/Kolkata'})`}>
          {points.length === 0 ? (
            <EmptyState title="No sales recorded for the selected period." description="" />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={points}>
                  <CartesianGrid {...CHART_GRID_PROPS} />
                  <XAxis dataKey="label" {...CHART_AXIS_PROPS} />
                  <YAxis {...CHART_AXIS_PROPS} />
                  <Tooltip {...CHART_TOOLTIP_STYLE} />
                  <Legend {...CHART_LEGEND_STYLE} />
                  <Area type="monotone" dataKey="revenue" name="Revenue (₹)" stroke={CHART_COLORS.primary} fill={CHART_COLORS.primary} fillOpacity={0.12} />
                  <Area type="monotone" dataKey="cost" name="COGS (₹)" stroke={CHART_COLORS.muted} fill={CHART_COLORS.muted} fillOpacity={0.08} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card title="Category Revenue Breakdown" subtitle={ov.range_label}>
          {categories.length === 0 ? (
            <EmptyState title="No category data available." description="" />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categories}>
                  <CartesianGrid {...CHART_GRID_PROPS} />
                  <XAxis dataKey="category" {...CHART_AXIS_PROPS} />
                  <YAxis {...CHART_AXIS_PROPS} />
                  <Tooltip {...CHART_TOOLTIP_STYLE} />
                  <Bar dataKey="revenue" name="Revenue (₹)" fill={CHART_COLORS.primary} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
