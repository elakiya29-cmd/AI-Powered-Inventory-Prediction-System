import { Package, Layers, Archive, Clock } from 'lucide-react'
import { StatCard } from '../ui'

export default function ProductStats({ summary }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        label="Total Active Products"
        value={summary?.total_active_products ?? 0}
        icon={Package}
      />
      <StatCard
        label="Active Categories"
        value={summary?.active_categories ?? 0}
        icon={Layers}
      />
      <StatCard
        label="Archived Products"
        value={summary?.archived_products ?? 0}
        icon={Archive}
      />
      <StatCard
        label="Recently Added (7d)"
        value={summary?.recently_added_products ?? 0}
        icon={Clock}
      />
    </div>
  )
}
