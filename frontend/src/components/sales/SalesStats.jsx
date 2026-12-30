import { IndianRupee, Receipt, TrendingUp, CheckCircle2, Clock } from 'lucide-react'
import { StatCard } from '../ui'
import { formatINR } from '../products'

export default function SalesStats({ summary }) {
  const range = summary?.range_label || 'Last 30 days'

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <StatCard
        label={`Total Revenue (${range})`}
        value={formatINR(summary?.total_revenue ?? 0)}
        icon={IndianRupee}
      />
      <StatCard
        label={`Transactions (${range})`}
        value={String(summary?.total_transactions ?? 0)}
        icon={Receipt}
      />
      <StatCard
        label={`Gross Profit (${range})`}
        value={formatINR(summary?.gross_profit ?? 0)}
        icon={TrendingUp}
      />
      <StatCard
        label="Payments Received"
        value={formatINR(summary?.payments_received ?? 0)}
        icon={CheckCircle2}
      />
      <StatCard
        label="Pending Payments"
        value={formatINR(summary?.pending_payments ?? 0)}
        icon={Clock}
      />
    </div>
  )
}
