import { Badge, Card, EmptyState, Table } from '../ui'
import { ProductPagination } from '../products'

const TYPE_VARIANTS = {
  STOCK_IN: 'success',
  STOCK_OUT: 'danger',
  ADJUSTMENT: 'warning',
}

export default function StockMovementReport({ data, page, onPageChange }) {
  if (!data) return null

  const columns = [
    {
      key: 'created_at',
      header: 'Date',
      render: (r) => <span className="text-xs text-muted">{new Date(r.created_at).toLocaleString('en-IN')}</span>,
    },
    { key: 'product_name', header: 'Product' },
    { key: 'sku', header: 'SKU' },
    {
      key: 'movement_type',
      header: 'Type',
      render: (r) => <Badge variant={TYPE_VARIANTS[r.movement_type] || 'default'}>{r.movement_type}</Badge>,
    },
    { key: 'quantity', header: 'Qty' },
    { key: 'quantity_before', header: 'Before' },
    { key: 'quantity_after', header: 'After' },
    { key: 'reason', header: 'Reason' },
    { key: 'source_type', header: 'Source' },
  ]

  return (
    <div className="space-y-6">
      {data.items?.length === 0 ? (
        <EmptyState title="No stock movements recorded for this period." description="" />
      ) : (
        <Card title="Stock Movement Ledger" subtitle={data.range_label} padding="p-0">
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
