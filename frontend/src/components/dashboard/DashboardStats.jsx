import {
  Package,
  Boxes,
  AlertTriangle,
  Ban,
  IndianRupee,
  Wallet,
} from 'lucide-react'
import { StatCard } from '../ui'
import { SAMPLE_STATS } from '../../data/dashboardMockData'

const ICON_MAP = {
  package: Package,
  boxes: Boxes,
  alert: AlertTriangle,
  ban: Ban,
  indianRupee: IndianRupee,
  wallet: Wallet,
}

export default function DashboardStats({ totalProducts }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {SAMPLE_STATS.map((stat) => {
        const isTotalProducts = stat.id === 'total-products'
        return (
          <StatCard
            key={stat.id}
            label={isTotalProducts ? 'Total Products' : stat.label}
            value={isTotalProducts ? String(totalProducts ?? 0) : stat.value}
            trend={isTotalProducts ? undefined : stat.trend}
            trendDirection={stat.trendDirection}
            icon={ICON_MAP[stat.iconKey]}
          />
        )
      })}
    </div>
  )
}
