import { Card, EmptyState, Table } from '../ui'
import { formatINR } from '../products'

export default function ProductReport({ data }) {
  if (!data) return null

  const topCols = [
    { key: 'product_name', header: 'Product' },
    { key: 'sku', header: 'SKU' },
    { key: 'category', header: 'Category' },
    { key: 'quantity_sold', header: 'Qty Sold', render: (r) => `${r.quantity_sold} ${r.unit}` },
    { key: 'revenue', header: 'Revenue', render: (r) => <span className="tabular-nums font-semibold">{formatINR(r.revenue)}</span> },
    { key: 'gross_profit', header: 'Gross Profit', render: (r) => <span className="tabular-nums">{formatINR(r.gross_profit)}</span> },
  ]

  const slowCols = [
    { key: 'product_name', header: 'Product' },
    { key: 'sku', header: 'SKU' },
    { key: 'quantity_sold', header: 'Qty Sold', render: (r) => `${r.quantity_sold} ${r.unit}` },
    { key: 'current_stock', header: 'Current Stock', render: (r) => `${r.current_stock} ${r.unit}` },
    { key: 'status_note', header: 'Observation Note' },
  ]

  return (
    <div className="space-y-6">
      {data.top_products?.length === 0 ? (
        <EmptyState title="No sales recorded for the selected period." description="" />
      ) : (
        <Card title="Top Selling Products (Ranked by Revenue)" subtitle={data.range_label} padding="p-0">
          <Table columns={topCols} data={data.top_products || []} />
        </Card>
      )}

      {data.slow_moving?.length > 0 && (
        <Card title="Low / Zero Recorded Sales Products" subtitle="Distinguishes stockouts and newly created items" padding="p-0">
          <Table columns={slowCols} data={data.slow_moving} />
        </Card>
      )}
    </div>
  )
}
