import { Card, EmptyState, StatCard, Table } from '../ui'
import { formatINR } from '../products'

export default function ProfitReport({ data }) {
  if (!data) return null

  const prodCols = [
    { key: 'product_name', header: 'Product' },
    { key: 'sku', header: 'SKU' },
    { key: 'quantity_sold', header: 'Qty Sold' },
    { key: 'revenue', header: 'Net Revenue', render: (r) => <span className="tabular-nums">{formatINR(r.revenue)}</span> },
    { key: 'cogs', header: 'COGS', render: (r) => <span className="tabular-nums text-muted">{formatINR(r.cogs)}</span> },
    {
      key: 'gross_profit',
      header: 'Gross Profit',
      render: (r) => (
        <span className={`tabular-nums font-semibold ${r.gross_profit < 0 ? 'text-danger' : 'text-success'}`}>
          {formatINR(r.gross_profit)}
        </span>
      ),
    },
    {
      key: 'gross_profit_margin',
      header: 'Margin',
      render: (r) => (r.gross_profit_margin !== null ? `${r.gross_profit_margin}%` : 'N/A'),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label={`Revenue (${data.range_label})`} value={formatINR(data.total_revenue)} />
        <StatCard label="Cost of Goods Sold" value={formatINR(data.total_cogs)} />
        <StatCard label="Gross Profit" value={formatINR(data.gross_profit)} />
        <StatCard
          label="Gross Profit Margin"
          value={data.gross_profit_margin !== null ? `${data.gross_profit_margin}%` : 'N/A'}
        />
      </div>

      {data.product_profitability?.length === 0 ? (
        <EmptyState title="No sales recorded for the selected period." description="" />
      ) : (
        <Card title="Product Profitability" subtitle="Includes proportional order-level discount allocation" padding="p-0">
          <Table columns={prodCols} data={data.product_profitability || []} />
        </Card>
      )}
    </div>
  )
}
