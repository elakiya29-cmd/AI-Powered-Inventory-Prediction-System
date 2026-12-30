import { Eye, Pencil, Archive, ArchiveRestore } from 'lucide-react'
import { Alert, Badge, Button, EmptyState, Skeleton, Table, Tooltip } from '../ui'

export function formatINR(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value || 0))
}

export default function ProductTable({
  products = [],
  loading,
  error,
  onRetry,
  onView,
  onEdit,
  onArchive,
  onRestore,
  onAddClick,
}) {
  if (error) {
    return (
      <Alert variant="danger" title="Unable to load products">
        <div className="flex flex-wrap items-center justify-between gap-2 mt-1">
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
        <Skeleton className="h-10 w-full" />
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <EmptyState
        title="No products found"
        description="Add your first product or adjust your search and filter criteria."
        action={
          onAddClick && (
            <Button size="sm" onClick={onAddClick}>
              Add Product
            </Button>
          )
        }
      />
    )
  }

  const columns = [
    { key: 'name', header: 'Product Name' },
    {
      key: 'sku',
      header: 'SKU',
      render: (row) => <span className="font-mono text-xs">{row.sku}</span>,
    },
    { key: 'category', header: 'Category' },
    {
      key: 'unit_price',
      header: 'Selling Price',
      render: (row) => <span className="tabular-nums">{formatINR(row.unit_price)}</span>,
    },
    {
      key: 'cost_price',
      header: 'Cost Price',
      render: (row) => <span className="tabular-nums text-muted">{formatINR(row.cost_price)}</span>,
    },
    {
      key: 'current_stock',
      header: 'Current Stock',
      render: (row) => (
        <span className="tabular-nums font-medium">
          {row.current_stock} {row.unit}
        </span>
      ),
    },
    {
      key: 'is_active',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.is_active ? 'success' : 'default'}>
          {row.is_active ? 'Active' : 'Archived'}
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
              onClick={() => onView?.(row)}
              aria-label={`View details for ${row.name}`}
              className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4" />
            </button>
          </Tooltip>

          {row.is_active ? (
            <>
              <Tooltip content="Edit Product">
                <button
                  type="button"
                  onClick={() => onEdit?.(row)}
                  aria-label={`Edit ${row.name}`}
                  className="p-1.5 rounded-lg text-muted hover:text-primary hover:bg-indigo-50 transition-colors cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </Tooltip>
              <Tooltip content="Archive Product">
                <button
                  type="button"
                  onClick={() => onArchive?.(row)}
                  aria-label={`Archive ${row.name}`}
                  className="p-1.5 rounded-lg text-muted hover:text-danger hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Archive className="w-4 h-4" />
                </button>
              </Tooltip>
            </>
          ) : (
            <Tooltip content="Restore Product">
              <button
                type="button"
                onClick={() => onRestore?.(row)}
                aria-label={`Restore Product ${row.name}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-success bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors cursor-pointer"
              >
                <ArchiveRestore className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Restore Product</span>
              </button>
            </Tooltip>
          )}
        </div>
      ),
    },
  ]

  return <Table columns={columns} data={products} />
}
