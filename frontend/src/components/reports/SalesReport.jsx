import { Badge, Card, EmptyState, StatCard, Table } from '../ui'
import { formatINR, ProductPagination } from '../products'

export default function SalesReport({ data, page, onPageChange }) {
  if (!data) return null

  const columns = [
    { key: 'invoice_number', header: 'Invoice #' },
    {
      key: 'created_at',
      header: 'Date',
      render: (r) => <span className="text-xs text-muted">{new Date(r.created_at).toLocaleString('en-IN')}</span>,
    },
    { key: 'customer_name', header: 'Customer' },
    { key: 'product_count', header: 'Items' },
    { key: 'total_amount', header: 'Total', render: (r) => <span className="tabular-nums font-semibold">{formatINR(r.total_amount)}</span> },
    { key: 'payment_method', header: 'Method' },
    {
      key: 'payment_status',
      header: 'Payment',
      render: (r) => <Badge variant={r.payment_status === 'Paid' ? 'success' : 'warning'}>{r.payment_status}</Badge>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <Badge variant={r.status === 'COMPLETED' ? 'success' : 'danger'}>{r.status}</Badge>,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label={`Revenue (${data.range_label})`} value={formatINR(data.total_revenue)} />
        <StatCard label="Completed Sales" value={String(data.total_transactions)} />
        <StatCard label="Payments Received" value={formatINR(data.payments_received)} />
        <StatCard label="Pending Payments" value={formatINR(data.pending_payments)} />
      </div>

      {data.items?.length === 0 ? (
        <EmptyState title="No sales recorded for the selected period." description="" />
      ) : (
        <Card title="Sales Transactions" subtitle={`${data.range_label} · Cancelled: ${data.cancelled_count}`} padding="p-0">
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
