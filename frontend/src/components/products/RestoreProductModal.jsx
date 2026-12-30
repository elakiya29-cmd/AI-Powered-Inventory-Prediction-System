import { useState } from 'react'
import { Button, Modal } from '../ui'

export default function RestoreProductModal({ product, onClose, onConfirm }) {
  const [submitting, setSubmitting] = useState(false)

  if (!product) return null

  const handleConfirm = async () => {
    setSubmitting(true)
    try {
      await onConfirm(product)
      onClose()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={Boolean(product)}
      onClose={onClose}
      title="Restore Product"
      description={`Restore "${product.name}" (${product.sku}) to your active catalogue?`}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} loading={submitting}>
            Restore Product
          </Button>
        </>
      }
    >
      <p className="text-sm text-muted">
        Restoring makes this product visible again in your Active Products list and
        available for inventory operations.
      </p>
    </Modal>
  )
}
