import { useEffect, useState } from 'react'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { Alert, Button, Input, Modal, SearchInput, Select } from '../ui'
import { formatINR } from '../products'
import { generateIdempotencyKey } from '../../services/inventoryService'
import * as inventoryService from '../../services/inventoryService'

export default function SalesForm({ open, onClose, onSubmit, onSaleCreated }) {
  const [products, setProducts] = useState([])
  const [productSearch, setProductSearch] = useState('')
  const [customerName, setCustomerName] = useState('Walk-in Customer')
  const [cart, setCart] = useState([])
  const [discount, setDiscount] = useState('0')
  const [paymentMethod, setPaymentMethod] = useState('Cash')
  const [paymentStatus, setPaymentStatus] = useState('Paid')
  const [notes, setNotes] = useState('')
  const [idempotencyKey, setIdempotencyKey] = useState('')
  const [confirmStep, setConfirmStep] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    setError('')
    setConfirmStep(false)
    setCustomerName('Walk-in Customer')
    setCart([])
    setDiscount('0')
    setPaymentMethod('Cash')
    setPaymentStatus('Paid')
    setNotes('')
    setProductSearch('')
    setIdempotencyKey(generateIdempotencyKey())

    inventoryService
      .getInventory({ page: 1, page_size: 50 })
      .then((res) => setProducts(res.items || []))
      .catch(() => setProducts([]))
  }, [open])

  const filteredProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase()
    if (!q) return true
    return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
  })

  const addToCart = (prod) => {
    if (prod.current_stock <= 0) return
    setCart((prev) => {
      const existing = prev.find((c) => c.id === prod.id)
      if (existing) {
        if (existing.quantity >= prod.current_stock) return prev
        return prev.map((c) => (c.id === prod.id ? { ...c, quantity: c.quantity + 1 } : c))
      }
      return [...prev, { ...prod, quantity: 1 }]
    })
  }

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c
        const next = c.quantity + delta
        if (next < 1 || next > c.current_stock) return c
        return { ...c, quantity: next }
      })
    )
  }

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((c) => c.id !== id))
  }

  const subtotal = cart.reduce((sum, item) => sum + item.unit_price * item.quantity, 0)
  const discountNum = Math.max(0, Number(discount) || 0)
  const estimatedTotal = Math.max(0, subtotal - discountNum)

  const handleProceed = (e) => {
    e.preventDefault()
    setError('')
    if (cart.length === 0) {
      setError('Please add at least one product to the sale.')
      return
    }
    if (discountNum > subtotal) {
      setError('Discount cannot exceed subtotal.')
      return
    }
    setConfirmStep(true)
  }

  const handleConfirmSale = async () => {
    setSubmitting(true)
    setError('')
    try {
      const sale = await onSubmit({
        customer_name: customerName.trim() || 'Walk-in Customer',
        items: cart.map((c) => ({ product_id: c.id, quantity: c.quantity })),
        discount: discountNum,
        payment_method: paymentMethod,
        payment_status: paymentStatus,
        notes: notes.trim(),
        idempotency_key: idempotencyKey,
      })
      onClose()
      onSaleCreated?.(sale)
    } catch (err) {
      setError(err.message || 'Failed to record sale.')
      setConfirmStep(false)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={confirmStep ? 'Confirm Sale' : 'Record Sale'}
      description={
        confirmStep
          ? 'Review estimated totals before deducting inventory.'
          : 'Select active products and record a customer sale.'
      }
      footer={
        confirmStep ? (
          <>
            <Button variant="outline" onClick={() => setConfirmStep(false)} disabled={submitting}>
              Back
            </Button>
            <Button onClick={handleConfirmSale} loading={submitting}>
              Confirm & Record Sale
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" form="record-sale-form">
              Review Sale
            </Button>
          </>
        )
      }
    >
      {error && <Alert variant="danger" className="mb-4">{error}</Alert>}

      {confirmStep ? (
        <div className="space-y-3 text-sm">
          <p className="text-muted">
            Customer: <span className="font-semibold text-ink">{customerName || 'Walk-in Customer'}</span>
          </p>
          <div className="p-3 rounded-xl bg-slate-50 border border-border space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-muted">Estimated Subtotal</span>
              <span className="tabular-nums">{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Discount</span>
              <span className="tabular-nums">-{formatINR(discountNum)}</span>
            </div>
            <div className="flex justify-between font-semibold text-ink pt-1 border-t border-border">
              <span>Estimated Total (finalized by backend)</span>
              <span className="tabular-nums">{formatINR(estimatedTotal)}</span>
            </div>
          </div>
          <p className="text-xs text-muted">
            Stock will be deducted atomically for {cart.length} product(s).
          </p>
        </div>
      ) : (
        <form id="record-sale-form" onSubmit={handleProceed} className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
          <Input
            label="Customer Name"
            placeholder="Walk-in Customer"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />

          <div className="space-y-2">
            <label className="block text-sm font-medium text-ink">Add Products</label>
            <SearchInput
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              placeholder="Search active products..."
            />
            <div className="max-h-32 overflow-y-auto border border-border rounded-lg divide-y divide-border">
              {filteredProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={p.current_stock <= 0}
                  onClick={() => addToCart(p)}
                  className="w-full px-3 py-2 text-left text-xs flex items-center justify-between hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span>
                    <span className="font-medium text-ink">{p.name}</span>{' '}
                    <span className="text-muted">({p.sku})</span>
                  </span>
                  <span className="tabular-nums text-muted">
                    {p.current_stock} {p.unit} · {formatINR(p.unit_price)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {cart.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Selected Items
              </p>
              <div className="border border-border rounded-lg divide-y divide-border">
                {cart.map((item) => (
                  <div key={item.id} className="p-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-medium text-ink truncate">{item.name}</p>
                      <p className="text-muted tabular-nums">
                        {formatINR(item.unit_price)} · Avail: {item.current_stock}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, -1)}
                        aria-label="Decrease quantity"
                        className="p-1 rounded border border-border hover:bg-slate-100 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center tabular-nums font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        aria-label="Increase quantity"
                        className="p-1 rounded border border-border hover:bg-slate-100 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <span className="w-20 text-right tabular-nums font-medium">
                        {formatINR(item.unit_price * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="p-1 text-danger hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Discount (₹)"
              type="number"
              min="0"
              step="0.01"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
            />
            <Select
              label="Payment Method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              placeholder=""
              options={[
                { value: 'Cash', label: 'Cash' },
                { value: 'UPI', label: 'UPI' },
                { value: 'Card', label: 'Card' },
                { value: 'Bank Transfer', label: 'Bank Transfer' },
                { value: 'Other', label: 'Other' },
              ]}
            />
            <Select
              label="Payment Status"
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value)}
              placeholder=""
              options={[
                { value: 'Paid', label: 'Paid' },
                { value: 'Pending', label: 'Pending' },
              ]}
            />
          </div>

          <Input
            label="Notes"
            placeholder="Optional sale notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <div className="p-3 rounded-lg bg-slate-50 border border-border text-xs flex justify-between font-semibold">
            <span>Estimated Total</span>
            <span className="tabular-nums">{formatINR(estimatedTotal)}</span>
          </div>
        </form>
      )}
    </Modal>
  )
}
