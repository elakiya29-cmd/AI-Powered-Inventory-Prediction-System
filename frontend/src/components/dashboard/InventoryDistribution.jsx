import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts'
import { Card, EmptyState } from '../ui'
import {
  CHART_LEGEND_STYLE,
  CHART_SERIES_PALETTE,
  CHART_TOOLTIP_STYLE,
} from '../../utils/chartTheme'

export default function InventoryDistribution({ categories = [] }) {
  const data = categories.map((c) => ({
    name: c.name,
    value: c.product_count,
  }))

  return (
    <Card
      title="Inventory Distribution"
      subtitle="Active product count by category"
    >
      {data.length === 0 ? (
        <EmptyState
          title="No categories yet"
          description="Add products to see your category distribution."
        />
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={52}
                outerRadius={82}
                paddingAngle={3}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={CHART_SERIES_PALETTE[index % CHART_SERIES_PALETTE.length]}
                  />
                ))}
              </Pie>
              <Tooltip {...CHART_TOOLTIP_STYLE} />
              <Legend {...CHART_LEGEND_STYLE} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  )
}
