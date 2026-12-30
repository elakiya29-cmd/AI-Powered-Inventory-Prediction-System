import { useCallback, useEffect, useState } from 'react'
import { Alert, Badge, Button, EmptyState, Input, Select, Skeleton, Table } from '../ui'
import { ProductPagination } from '../products'
import * as inventoryService from '../../services/inventoryService'

const MOVEMENT_BADGES = {
  STOCK_IN: { label: 'Stock In', variant: 'success' },
  STOCK_OUT: { label: 'Stock Out', variant: 'danger' },
  ADJUSTMENT: { label: 'Adjustment', variant: 'warning' },
}

export default function StockMovementHistory({ products = [], refreshKey = 0 }) {
  const [movements, setMovements] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [productId, setProductId] = useState('')
  const [movementType, setMovementType] = useState('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)

  const fetchMovements = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await inventoryService.getStockMovements({
        product_id: productId,
        movement_type: movementType,
        start_date: startDate,
        end_date: endDate,
        page,
        page_size: 10,
      })
      setMovements(data.items || [])
      setTotal(data.total || 0)
      setTotalPages(data.total_pages || 1)
    } catch (err) {
      setError(err.message || 'Failed to load stock movement history.')
    } finally {
      setLoading(false)
    }
  }, [productId, movementType, startDate, endDate, page, refreshKey])

  useEffect(() => {
    fetchMovements()
  }, [fetchMovements])

  const columns = [
    {
      key: 'created_at',
      header: 'Date & Time',
      render: (row) => (
        <span className="text-xs text-muted">
          {new Date(row.created_at).toLocaleString('en-IN')}
        </span>
      ),
    },
    { key: 'product_name', header: 'Product' },
    {
      key: 'sku',
      header: 'SKU',
      render: (row) => <span className="font-mono text-xs">{row.sku}</span>,
    },
    {
      key: 'movement_type',
      header: 'Type',
      render: (row) => {
        const cfg = MOVEMENT_BADGES[row.movement_type] || { label: row.movement_type, variant: 'default' }
        return <Badge variant={cfg.variant}>{cfg.label}</Badge>
      },
    },
    {
      key: 'quantity',
      header: 'Qty Change',
      render: (row) => {
        const delta = row.quantity_after - row.quantity_before
        return (
          <span className="tabular-nums font-semibold">
            {delta > 0 ? `+${delta}` : delta}
          </span>
        )
      },
    },
    {
      key: 'quantity_before',
      header: 'Previous',
      render: (row) => <span className="tabular-nums text-muted">{row.quantity_before}</span>,
    },
    {
      key: 'quantity_after',
      header: 'Updated',
      render: (row) => <span className="tabular-nums font-medium">{row.quantity_after}</span>,
    },
    { key: 'reason', header: 'Reason' },
    {
      key: 'reference_number',
      header: 'Reference',
      render: (row) => <span className="text-xs text-muted">{row.reference_number || '—'}</span>,
    },
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Select
          aria-label="Filter by product"
          value={productId}
          onChange={(e) => {
            setProductId(e.target.value)
            setPage(1)
          }}
          placeholder=""
          options={[
            { value: '', label: 'All Products' },
            ...products.map((p) => ({ value: p.id, label: `${p.name} (${p.sku})` })),
          ]}
        />
        <Select
          aria-label="Filter by movement type"
          value={movementType}
          onChange={(e) => {
            setMovementType(e.target.value)
            setPage(1)
          }}
          placeholder=""
          options={[
            { value: 'all', label: 'All Movement Types' },
            { value: 'STOCK_IN', label: 'Stock In' },
            { value: 'STOCK_OUT', label: 'Stock Out' },
            { value: 'ADJUSTMENT', label: 'Adjustment' },
          ]}
        />
        <Input
          type="date"
          aria-label="Start date"
          value={startDate}
          onChange={(e) => {
            setStartDate(e.target.value)
            setPage(1)
          }}
        />
        <Input
          type="date"
          aria-label="End date"
          value={endDate}
          onChange={(e) => {
            setEndDate(e.target.value)
            setPage(1)
          }}
        />
      </div>

      {error ? (
        <Alert variant="danger" title="Unable to load history">
          <div className="flex items-center justify-between gap-2 mt-1">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={fetchMovements}>
              Retry
            </Button>
          </div>
        </Alert>
      ) : loading ? (
        <div className="bg-surface border border-border rounded-xl p-5 space-y-3">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
        </div>
      ) : movements.length === 0 ? (
        <EmptyState
          title="No stock movements recorded"
          description="Stock In, Stock Out, and Adjustment transactions will appear here."
        />
      ) : (
        <>
          <Table columns={columns} data={movements} />
          <ProductPagination
            page={page}
            totalPages={totalPages}
            total={total}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}
