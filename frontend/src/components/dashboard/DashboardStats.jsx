import {
  Package,
  Boxes,
  AlertTriangle,
  Ban,
  IndianRupee,
  Wallet,
} from 'lucide-react'
import { StatCard } from '../ui'
import { formatINR } from '../products'

export default function DashboardStats({ summary, salesSummary }) {
  const unitText =
    summary?.unit_breakdown?.length > 0
      ? summary.unit_breakdown.map((u) => `${u.total_units} ${u.unit}`).join(' · ')
      : '0 units'

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <StatCard
        label="Total Products"
        value={String(summary?.total_active_products ?? 0)}
        icon={Package}
      />
      <StatCard
        label="Available Stock (by Unit)"
        value={unitText}
        icon={Boxes}
      />
      <StatCard
        label="Low Stock Items"
        value={String(summary?.low_stock_count ?? 0)}
        icon={AlertTriangle}
      />
      <StatCard
        label="Out of Stock Items"
        value={String(summary?.out_of_stock_count ?? 0)}
        icon={Ban}
      />
      <StatCard
        label={`Total Sales (${salesSummary?.range_label || 'Last 30 days'})`}
        value={formatINR(salesSummary?.total_revenue ?? 0)}
        icon={IndianRupee}
      />
      <StatCard
        label="Inventory Cost Value"
        value={formatINR(summary?.total_inventory_value ?? 0)}
        icon={Wallet}
      />
    </div>
  )
}
