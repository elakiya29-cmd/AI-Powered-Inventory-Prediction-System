import { useEffect, useState } from 'react'
import { Alert, Button, Input, Modal, Select } from '../ui'
import { generateIdempotencyKey } from '../../services/inventoryService'

const REASONS = [
  { value: 'Damaged Goods', label: 'Damaged Goods' },
  { value: 'Expired Products', label: 'Expired Products' },
  { value: 'Supplier Return', label: 'Supplier Return' },
  { value: 'Internal Use', label: 'Internal Use' },
  { value: 'Other', label: 'Other' },
]

export default function StockOutModal({
  open,
  onClose,
  products = [],
  initialProduct = null,
  onSubmit,
}) {
  const [productId, setProductId] = useState('')
  const [quantity, setQuantity] = useState('')
  const [reason, setReason] = useState('Damaged Goods')
  const [referenceNumber, setReferenceNumber] = useState('')
  const [notes, setNotes] = useState('')
  const [idempotencyKey, setIdempotencyKey] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    setError('')
    setQuantity('')
    setReason('Damaged Goods')
    setReferenceNumber('')
    setNotes('')
    setIdempotencyKey(generateIdempotencyKey())
    setProductId(initialProduct?.id || products[0]?.id || '')
  }, [open, initialProduct, products])

  const selectedProduct = products.find((p) => p.id === productId)
  const available = selectedProduct?.current_stock ?? 0
  const qtyNum = Number(quantity) || 0
  const remaining = available - qtyNum

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!productId) {
      setError('Please select a product.')
      return
    }
    const num = Number(quantity)
    if (!Number.isInteger(num) || num < 1) {
      setError('Quantity must be a positive whole number.')
      return
    }
    if (num > available) {
      setError(`Insufficient stock. Available: ${available}.`)
      return
    }
    setSubmitting(true)
    try {
      await onSubmit({
        product_id: productId,
        quantity: num,
        reason,
        reference_number: referenceNumber.trim(),
        notes: notes.trim(),
        idempotency_key: idempotencyKey,
      })
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to record stock out.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Stock Out"
      description="Remove stock for non-sales reasons (damaged, expired, internal use)."
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="stock-out-form" variant="danger" loading={submitting}>
            Save Stock Out
          </Button>
        </>
      }
    >
      <form id="stock-out-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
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
            label="Available Stock"
            value={`${available} ${selectedProduct?.unit || ''}`}
            disabled
          />
          <Input
            label="Quantity to Remove *"
            type="number"
            min="1"
            max={available}
            step="1"
            placeholder="0"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
          />
        </div>

        {qtyNum > 0 && (
          <div
            className={`p-3 rounded-lg border text-xs flex items-center justify-between ${
              remaining < 0
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-slate-50 border-border text-ink'
            }`}
          >
            <span>Available: {available} - Removing: {qtyNum}</span>
            <span className="font-semibold">Remaining: {remaining}</span>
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
            placeholder="Optional reference #"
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
