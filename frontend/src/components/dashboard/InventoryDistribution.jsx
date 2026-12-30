import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts'
import { Card } from '../ui'
import { CATEGORY_DISTRIBUTION } from '../../data/dashboardMockData'
import {
  CHART_LEGEND_STYLE,
  CHART_SERIES_PALETTE,
  CHART_TOOLTIP_STYLE,
} from '../../utils/chartTheme'

export default function InventoryDistribution() {
  return (
    <Card
      title="Inventory Distribution (Sample)"
      subtitle="Illustrative share by category"
    >
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={CATEGORY_DISTRIBUTION}
              dataKey="value"
              nameKey="name"
              innerRadius={52}
              outerRadius={82}
              paddingAngle={3}
            >
              {CATEGORY_DISTRIBUTION.map((entry, index) => (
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
    </Card>
  )
}
