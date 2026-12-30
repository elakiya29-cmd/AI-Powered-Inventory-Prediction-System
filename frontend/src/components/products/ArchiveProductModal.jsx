import { useState } from 'react'
import { Button, Modal } from '../ui'

export default function ArchiveProductModal({ product, onClose, onConfirm }) {
  const [submitting, setSubmitting] = useState(false)

  if (!product) return null

  const handleConfirm = async () => {
    setSubmitting(true)
    try {
      await onConfirm(product.id)
      onClose()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={Boolean(product)}
      onClose={onClose}
      title="Archive Product"
      description={`Archive "${product.name}" (${product.sku})?`}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleConfirm} loading={submitting}>
            Archive Product
          </Button>
        </>
      }
    >
      <p className="text-sm text-muted">
        Archiving hides this product from your active catalogue while preserving its record
        and future inventory or sales history. You can restore it anytime.
      </p>
    </Modal>
  )
}
