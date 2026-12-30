import { useEffect, useState } from 'react'
import { Alert, Button, Input, Modal } from '../ui'

export default function CancelSaleModal({ sale, onClose, onConfirm }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!sale) return
    setReason('')
    setError('')
  }, [sale])

  if (!sale) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (reason.trim().length < 2) {
      setError('Please enter a cancellation reason.')
      return
    }
    setSubmitting(true)
    try {
      await onConfirm(sale.id, reason.trim())
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to cancel sale.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={Boolean(sale)}
      onClose={onClose}
      title={`Cancel Sale ${sale.invoice_number}`}
      description="This action restores product stock and excludes the sale from active totals."
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Keep Sale
          </Button>
          <Button type="submit" form="cancel-sale-form" variant="danger" loading={submitting}>
            Cancel Sale
          </Button>
        </>
      }
    >
      <form id="cancel-sale-form" onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert variant="danger">{error}</Alert>}

        <p className="text-xs text-muted">
          Cancelling this sale will restore its product quantities and remove the sale from
          active sales calculations. Payment refunds are not automatically processed and must
          be handled separately.
        </p>

        <Input
          label="Cancellation Reason *"
          placeholder="e.g. Customer returned order"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          required
        />
      </form>
    </Modal>
  )
}
