import { Package, CheckCircle2, AlertTriangle, Ban, Boxes, Wallet } from 'lucide-react'
import { StatCard } from '../ui'
import { formatINR } from '../products'

export default function InventoryStats({ summary }) {
  const unitText =
    summary?.unit_breakdown?.length > 0
      ? summary.unit_breakdown.map((u) => `${u.total_units} ${u.unit}`).join(' · ')
      : '0 units'

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <StatCard
        label="Total Active Products"
        value={summary?.total_active_products ?? 0}
        icon={Package}
      />
      <StatCard
        label="Products In Stock"
        value={summary?.in_stock_count ?? 0}
        icon={CheckCircle2}
      />
      <StatCard
        label="Low Stock Products"
        value={summary?.low_stock_count ?? 0}
        icon={AlertTriangle}
      />
      <StatCard
        label="Out of Stock Products"
        value={summary?.out_of_stock_count ?? 0}
        icon={Ban}
      />
      <StatCard
        label="Stock Units by Measurement"
        value={unitText}
        icon={Boxes}
      />
      <StatCard
        label="Total Inventory Cost Value"
        value={formatINR(summary?.total_inventory_value ?? 0)}
        icon={Wallet}
      />
    </div>
  )
}
