import { ArrowDownLeft, ArrowUpRight, SlidersHorizontal, History } from 'lucide-react'
import { Alert, Button, EmptyState, Skeleton, Table, Tooltip } from '../ui'
import { formatINR } from '../products'
import StockStatusBadge from './StockStatusBadge'

export default function InventoryTable({
  items = [],
  loading,
  error,
  onRetry,
  onStockIn,
  onStockOut,
  onAdjust,
  onViewHistory,
}) {
  if (error) {
    return (
      <Alert variant="danger" title="Unable to load inventory">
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
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="No inventory items found"
        description="Add products in Product Management or adjust your filters."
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
      key: 'current_stock',
      header: 'Current Stock',
      render: (row) => <span className="tabular-nums font-semibold">{row.current_stock}</span>,
    },
    { key: 'unit', header: 'Unit' },
    {
      key: 'reorder_level',
      header: 'Reorder Level',
      render: (row) => <span className="tabular-nums text-muted">{row.reorder_level}</span>,
    },
    {
      key: 'cost_price',
      header: 'Cost Price',
      render: (row) => <span className="tabular-nums">{formatINR(row.cost_price)}</span>,
    },
    {
      key: 'inventory_value',
      header: 'Inventory Value',
      render: (row) => <span className="tabular-nums font-medium">{formatINR(row.inventory_value)}</span>,
    },
    {
      key: 'stock_status',
      header: 'Stock Status',
      render: (row) => <StockStatusBadge status={row.stock_status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="inline-flex items-center gap-1">
          <Tooltip content="Stock In">
            <button
              type="button"
              onClick={() => onStockIn?.(row)}
              aria-label={`Stock in for ${row.name}`}
              className="p-1.5 rounded-lg text-success hover:bg-emerald-50 transition-colors cursor-pointer"
            >
              <ArrowDownLeft className="w-4 h-4" />
            </button>
          </Tooltip>
          <Tooltip content="Stock Out">
            <button
              type="button"
              onClick={() => onStockOut?.(row)}
              disabled={row.current_stock === 0}
              aria-label={`Stock out for ${row.name}`}
              className="p-1.5 rounded-lg text-danger hover:bg-red-50 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </Tooltip>
          <Tooltip content="Adjust Stock">
            <button
              type="button"
              onClick={() => onAdjust?.(row)}
              aria-label={`Adjust stock for ${row.name}`}
              className="p-1.5 rounded-lg text-primary hover:bg-indigo-50 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </Tooltip>
          <Tooltip content="View History">
            <button
              type="button"
              onClick={() => onViewHistory?.(row)}
              aria-label={`View stock history for ${row.name}`}
              className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <History className="w-4 h-4" />
            </button>
          </Tooltip>
        </div>
      ),
    },
  ]

  return <Table columns={columns} data={items} />
}
