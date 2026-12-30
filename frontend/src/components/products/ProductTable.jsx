import { Alert, Badge, Button, Dropdown, EmptyState, Skeleton, Table } from '../ui'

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
      render: (row) => {
        const items = [
          { label: 'View Details', onClick: () => onView?.(row) },
          { label: 'Edit', onClick: () => onEdit?.(row) },
          row.is_active
            ? { label: 'Archive', onClick: () => onArchive?.(row) }
            : { label: 'Restore', onClick: () => onRestore?.(row) },
        ]
        return <Dropdown triggerLabel="Actions" items={items} />
      },
    },
  ]

  return <Table columns={columns} data={products} />
}
