import { ArchiveRestore } from 'lucide-react'
import { Badge, Button, Modal } from '../ui'
import { formatINR } from './ProductTable'

export default function ProductDetails({ product, onClose, onRestore }) {
  if (!product) return null

  const rows = [
    ['SKU', product.sku],
    ['Category', product.category],
    ['Selling Price', formatINR(product.unit_price)],
    ['Cost Price', formatINR(product.cost_price)],
    ['Current Stock', `${product.current_stock} ${product.unit}`],
    ['Reorder Level', `${product.reorder_level} ${product.unit}`],
    ['Supplier', product.supplier_name || '—'],
    ['Created', new Date(product.created_at).toLocaleString('en-IN')],
    ['Last Updated', new Date(product.updated_at).toLocaleString('en-IN')],
  ]

  return (
    <Modal
      open={Boolean(product)}
      onClose={onClose}
      title={product.name}
      description="Product catalogue details"
      footer={
        <>
          {!product.is_active && onRestore && (
            <Button
              variant="outline"
              onClick={() => {
                onClose()
                onRestore(product)
              }}
            >
              <ArchiveRestore className="w-4 h-4" aria-hidden="true" />
              Restore Product
            </Button>
          )}
          <Button onClick={onClose}>Close</Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted">Status</span>
          <Badge variant={product.is_active ? 'success' : 'default'}>
            {product.is_active ? 'Active' : 'Archived'}
          </Badge>
        </div>

        {product.description && (
          <p className="text-xs text-muted bg-slate-50 border border-border rounded-lg p-3">
            {product.description}
          </p>
        )}

        <dl className="divide-y divide-border text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="py-2 flex items-center justify-between gap-4">
              <dt className="text-muted text-xs">{label}</dt>
              <dd className="font-medium text-ink text-right">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Modal>
  )
}
