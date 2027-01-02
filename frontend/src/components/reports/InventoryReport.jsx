import { Card, EmptyState, StatCard, Table } from '../ui'
import { formatINR, ProductPagination } from '../products'
import { StockStatusBadge } from '../inventory'

export default function InventoryReport({ data, page, onPageChange }) {
  if (!data) return null

  const columns = [
    { key: 'name', header: 'Product' },
    { key: 'sku', header: 'SKU' },
    { key: 'category', header: 'Category' },
    { key: 'current_stock', header: 'Stock', render: (r) => `${r.current_stock} ${r.unit}` },
    { key: 'reorder_level', header: 'Reorder' },
    { key: 'cost_price', header: 'Cost Price', render: (r) => formatINR(r.cost_price) },
    { key: 'inventory_value', header: 'Cost Value', render: (r) => <span className="font-semibold tabular-nums">{formatINR(r.inventory_value)}</span> },
    { key: 'stock_status', header: 'Status', render: (r) => <StockStatusBadge status={r.stock_status} /> },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Products" value={String(data.total_active_products)} />
        <StatCard label="In Stock" value={String(data.in_stock_count)} />
        <StatCard label="Low / Out of Stock" value={String(data.low_stock_count + data.out_of_stock_count)} />
        <StatCard label="Current Cost Valuation" value={formatINR(data.total_inventory_value)} />
      </div>

      {data.items?.length === 0 ? (
        <EmptyState title="Add products to start inventory reporting." description="" />
      ) : (
        <Card title="Current Inventory Valuation Snapshot" subtitle="Cost-based valuation of active products" padding="p-0">
          <Table columns={columns} data={data.items || []} />
        </Card>
      )}

      <ProductPagination
        page={page}
        totalPages={data.total_pages || 1}
        total={data.total || 0}
        onPageChange={onPageChange}
      />
    </div>
  )
}
