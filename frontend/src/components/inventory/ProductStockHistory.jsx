import { useEffect, useState } from 'react'
import { Alert, Badge, Button, EmptyState, Modal, Skeleton } from '../ui'
import * as inventoryService from '../../services/inventoryService'

const MOVEMENT_BADGES = {
  STOCK_IN: { label: 'Stock In', variant: 'success' },
  STOCK_OUT: { label: 'Stock Out', variant: 'danger' },
  ADJUSTMENT: { label: 'Adjustment', variant: 'warning' },
}

export default function ProductStockHistory({ product, onClose }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!product) return
    let active = true
    setLoading(true)
    setError('')
    inventoryService
      .getProductStockHistory(product.id, { page: 1, page_size: 20 })
      .then((res) => {
        if (active) setItems(res.items || [])
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load history.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [product])

  if (!product) return null

  return (
    <Modal
      open={Boolean(product)}
      onClose={onClose}
      title={`${product.name} (${product.sku})`}
      description={`Current Stock: ${product.current_stock} ${product.unit}`}
      footer={<Button onClick={onClose}>Close</Button>}
    >
      <div className="max-h-80 overflow-y-auto space-y-3">
        {error && <Alert variant="danger">{error}</Alert>}
        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="No movement history"
            description="No stock movements have been recorded for this product yet."
          />
        ) : (
          items.map((m) => {
            const cfg = MOVEMENT_BADGES[m.movement_type] || { label: m.movement_type, variant: 'default' }
            const delta = m.quantity_after - m.quantity_before
            return (
              <div
                key={m.id}
                className="p-3 rounded-xl bg-slate-50 border border-border flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant={cfg.variant}>{cfg.label}</Badge>
                    <span className="text-xs font-semibold tabular-nums">
                      {delta > 0 ? `+${delta}` : delta} ({m.quantity_before} → {m.quantity_after})
                    </span>
                  </div>
                  <p className="text-xs text-ink">{m.reason}</p>
                </div>
                <span className="text-[11px] text-muted whitespace-nowrap">
                  {new Date(m.created_at).toLocaleDateString('en-IN')}
                </span>
              </div>
            )
          })
        )}
      </div>
    </Modal>
  )
}
