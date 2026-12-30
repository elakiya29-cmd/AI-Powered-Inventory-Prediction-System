import { useEffect, useState } from 'react'
import { Alert, Button, Input, Modal, Select } from '../ui'
import { generateIdempotencyKey } from '../../services/inventoryService'

export default function StockAdjustmentModal({
  open,
  onClose,
  products = [],
  initialProduct = null,
  onSubmit,
}) {
  const [productId, setProductId] = useState('')
  const [actualStock, setActualStock] = useState('')
  const [reason, setReason] = useState('')
  const [notes, setNotes] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [idempotencyKey, setIdempotencyKey] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    setError('')
    setReason('')
    setNotes('')
    setConfirmed(false)
    setIdempotencyKey(generateIdempotencyKey())
    const target = initialProduct || products[0]
    setProductId(target?.id || '')
    setActualStock(target ? String(target.current_stock ?? 0) : '')
  }, [open, initialProduct, products])

  const selectedProduct = products.find((p) => p.id === productId)
  const recorded = selectedProduct?.current_stock ?? 0
  const actualNum = actualStock === '' ? recorded : Number(actualStock)
  const diff = actualNum - recorded

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!productId) {
      setError('Please select a product.')
      return
    }
    if (!Number.isInteger(actualNum) || actualNum < 0) {
      setError('Actual stock must be a non-negative whole number.')
      return
    }
    if (diff === 0) {
      setError('Actual stock matches recorded stock; no adjustment needed.')
      return
    }
    if (reason.trim().length < 2) {
      setError('Please provide an adjustment reason.')
      return
    }
    if (!confirmed) {
      setError('Please confirm the stock adjustment before saving.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        product_id: productId,
        actual_stock: actualNum,
        expected_previous_stock: recorded,
        reason: reason.trim(),
        notes: notes.trim(),
        idempotency_key: idempotencyKey,
      })
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to adjust stock.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Stock Adjustment"
      description="Reconcile recorded stock with physical inventory count."
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="stock-adjust-form" loading={submitting}>
            Confirm Adjustment
          </Button>
        </>
      }
    >
      <form id="stock-adjust-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && <Alert variant="danger">{error}</Alert>}

        <Select
          label="Select Product *"
          value={productId}
          onChange={(e) => {
            const id = e.target.value
            setProductId(id)
            const p = products.find((item) => item.id === id)
            setActualStock(p ? String(p.current_stock ?? 0) : '')
          }}
          placeholder="Choose product"
          options={products.map((p) => ({
            value: p.id,
            label: `${p.name} (${p.sku})`,
          }))}
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Recorded Stock"
            value={`${recorded} ${selectedProduct?.unit || ''}`}
            disabled
          />
          <Input
            label="Actual Counted Stock *"
            type="number"
            min="0"
            step="1"
            value={actualStock}
            onChange={(e) => setActualStock(e.target.value)}
            required
          />
        </div>

        <div className="p-3 rounded-lg bg-slate-50 border border-border text-xs flex items-center justify-between">
          <span>Recorded: {recorded} → Actual: {actualNum}</span>
          <span className="font-semibold">
            Difference: {diff > 0 ? `+${diff}` : diff}
          </span>
        </div>

        <Input
          label="Adjustment Reason *"
          placeholder="e.g. Physical cycle count discrepancy"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          required
        />

        <Input
          label="Notes"
          placeholder="Optional audit notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <label className="flex items-center gap-2 text-xs text-ink cursor-pointer">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="rounded border-border text-primary focus:ring-primary"
          />
          I confirm this physical stock count and want to record an immutable adjustment.
        </label>
      </form>
    </Modal>
  )
}
