import { useEffect, useState } from 'react'
import { Alert, Button, Input, Modal, Select } from '../ui'
import { generateIdempotencyKey } from '../../services/inventoryService'

const REASONS = [
  { value: 'Initial Stock', label: 'Initial Stock' },
  { value: 'Supplier Purchase', label: 'Supplier Purchase' },
  { value: 'Customer Return', label: 'Customer Return' },
  { value: 'Other', label: 'Other' },
]

export default function StockInModal({
  open,
  onClose,
  products = [],
  initialProduct = null,
  onSubmit,
}) {
  const [productId, setProductId] = useState('')
  const [quantity, setQuantity] = useState('')
  const [reason, setReason] = useState('Supplier Purchase')
  const [referenceNumber, setReferenceNumber] = useState('')
  const [notes, setNotes] = useState('')
  const [idempotencyKey, setIdempotencyKey] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    setError('')
    setQuantity('')
    setReason('Supplier Purchase')
    setReferenceNumber('')
    setNotes('')
    setIdempotencyKey(generateIdempotencyKey())
    setProductId(initialProduct?.id || products[0]?.id || '')
  }, [open, initialProduct, products])

  const selectedProduct = products.find((p) => p.id === productId)
  const currentStock = selectedProduct?.current_stock ?? 0
  const qtyNum = Number(quantity) || 0
  const newStock = currentStock + qtyNum

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!productId) {
      setError('Please select a product.')
      return
    }
    if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
      setError('Quantity must be a positive whole number.')
      return
    }
    setSubmitting(true)
    try {
      await onSubmit({
        product_id: productId,
        quantity: Number(quantity),
        reason,
        reference_number: referenceNumber.trim(),
        notes: notes.trim(),
        idempotency_key: idempotencyKey,
      })
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to record stock in.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Stock In"
      description="Add incoming stock to an active product."
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="stock-in-form" loading={submitting}>
            Save Stock In
          </Button>
        </>
      }
    >
      <form id="stock-in-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && <Alert variant="danger">{error}</Alert>}

        <Select
          label="Select Product *"
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          placeholder="Choose product"
          options={products.map((p) => ({
            value: p.id,
            label: `${p.name} (${p.sku})`,
          }))}
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Current Stock"
            value={`${currentStock} ${selectedProduct?.unit || ''}`}
            disabled
          />
          <Input
            label="Quantity to Add *"
            type="number"
            min="1"
            step="1"
            placeholder="0"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
          />
        </div>

        {qtyNum > 0 && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between">
            <span>Current: {currentStock} + Adding: {qtyNum}</span>
            <span className="font-semibold">New Stock: {newStock}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Reason *"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder=""
            options={REASONS}
          />
          <Input
            label="Reference Number"
            placeholder="Optional PO / Invoice #"
            value={referenceNumber}
            onChange={(e) => setReferenceNumber(e.target.value)}
          />
        </div>

        <Input
          label="Notes"
          placeholder="Optional notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </form>
    </Modal>
  )
}
