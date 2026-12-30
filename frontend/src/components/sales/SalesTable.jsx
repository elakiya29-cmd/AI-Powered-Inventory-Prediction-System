import { Eye, FileText, Printer, XCircle } from 'lucide-react'
import { Alert, Badge, Button, EmptyState, Skeleton, Table, Tooltip } from '../ui'
import { formatINR } from '../products'

export default function SalesTable({
  sales = [],
  loading,
  error,
  onRetry,
  onViewDetails,
  onViewInvoice,
  onPrintInvoice,
  onCancelSale,
  onRecordClick,
}) {
  if (error) {
    return (
      <Alert variant="danger" title="Unable to load sales">
        <div className="flex items-center justify-between gap-2 mt-1">
          <span>{error}</span>
          {onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              Retry
            </Button>
          )}
        </div>
      </Alert>
    )
  }

  if (loading) {
    return (
      <div className="bg-surface border border-border rounded-xl p-5 space-y-3">
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    )
  }

  if (sales.length === 0) {
    return (
      <EmptyState
        title="No sales recorded yet"
        description="Record your first sale to automatically deduct inventory and generate an invoice."
        action={
          onRecordClick && (
            <Button size="sm" onClick={onRecordClick}>
              Record Sale
            </Button>
          )
        }
      />
    )
  }

  const columns = [
    {
      key: 'invoice_number',
      header: 'Invoice #',
      render: (row) => <span className="font-mono text-xs font-semibold">{row.invoice_number}</span>,
    },
    {
      key: 'created_at',
      header: 'Date & Time',
      render: (row) => (
        <span className="text-xs text-muted">
          {new Date(row.created_at).toLocaleString('en-IN')}
        </span>
      ),
    },
    { key: 'customer_name', header: 'Customer' },
    {
      key: 'items',
      header: 'Items',
      render: (row) => <span className="tabular-nums">{row.items?.length || 0}</span>,
    },
    {
      key: 'total_amount',
      header: 'Total',
      render: (row) => <span className="tabular-nums font-semibold">{formatINR(row.total_amount)}</span>,
    },
    { key: 'payment_method', header: 'Method' },
    {
      key: 'payment_status',
      header: 'Payment',
      render: (row) => (
        <Badge variant={row.payment_status === 'Paid' ? 'success' : 'warning'}>
          {row.payment_status}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'COMPLETED' ? 'success' : 'danger'}>
          {row.status === 'COMPLETED' ? 'Completed' : 'Cancelled'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="inline-flex items-center gap-1">
          <Tooltip content="View Details">
            <button
              type="button"
              onClick={() => onViewDetails?.(row)}
              aria-label={`View details for ${row.invoice_number}`}
              className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-slate-100 cursor-pointer"
            >
              <Eye className="w-4 h-4" />
            </button>
          </Tooltip>
          <Tooltip content="View Invoice">
            <button
              type="button"
              onClick={() => onViewInvoice?.(row)}
              aria-label={`View invoice ${row.invoice_number}`}
              className="p-1.5 rounded-lg text-muted hover:text-primary hover:bg-indigo-50 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
            </button>
          </Tooltip>
          <Tooltip content="Print Invoice">
            <button
              type="button"
              onClick={() => onPrintInvoice?.(row)}
              aria-label={`Print invoice ${row.invoice_number}`}
              className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-slate-100 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
            </button>
          </Tooltip>
          {row.status === 'COMPLETED' && (
            <Tooltip content="Cancel Sale">
              <button
                type="button"
                onClick={() => onCancelSale?.(row)}
                aria-label={`Cancel sale ${row.invoice_number}`}
                className="p-1.5 rounded-lg text-muted hover:text-danger hover:bg-red-50 cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </Tooltip>
          )}
        </div>
      ),
    },
  ]

  return <Table columns={columns} data={sales} />
}
