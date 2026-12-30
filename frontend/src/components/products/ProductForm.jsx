import { useEffect, useState } from 'react'
import { Alert, Button, Input, Modal, Select } from '../ui'

const UNIT_OPTIONS = [
  { value: 'Pieces', label: 'Pieces' },
  { value: 'Kilograms', label: 'Kilograms' },
  { value: 'Grams', label: 'Grams' },
  { value: 'Litres', label: 'Litres' },
  { value: 'Boxes', label: 'Boxes' },
  { value: 'Packs', label: 'Packs' },
  { value: 'Units', label: 'Units' },
]

const INITIAL_FORM = {
  name: '',
  sku: '',
  category: '',
  description: '',
  unit_price: '',
  cost_price: '',
  unit: 'Pieces',
  reorder_level: '10',
  supplier_name: '',
}

export default function ProductForm({
  open,
  onClose,
  onSubmit,
  initialProduct = null,
  categories = [],
}) {
  const isEdit = Boolean(initialProduct)
  const [form, setForm] = useState(INITIAL_FORM)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    setError('')
    if (initialProduct) {
      setForm({
        name: initialProduct.name || '',
        sku: initialProduct.sku || '',
        category: initialProduct.category || '',
        description: initialProduct.description || '',
        unit_price: String(initialProduct.unit_price ?? ''),
        cost_price: String(initialProduct.cost_price ?? ''),
        unit: initialProduct.unit || 'Pieces',
        reorder_level: String(initialProduct.reorder_level ?? 10),
        supplier_name: initialProduct.supplier_name || '',
      })
    } else {
      setForm(INITIAL_FORM)
    }
  }, [open, initialProduct])

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.name.trim() || !form.sku.trim() || !form.category.trim()) {
      setError('Product Name, SKU, and Category are required.')
      return
    }

    const unitPrice = Number(form.unit_price)
    const costPrice = Number(form.cost_price)
    const reorderLevel = Number(form.reorder_level)

    if (Number.isNaN(unitPrice) || unitPrice < 0 || Number.isNaN(costPrice) || costPrice < 0) {
      setError('Selling Price and Cost Price must be non-negative numbers.')
      return
    }
    if (!Number.isInteger(reorderLevel) || reorderLevel < 0) {
      setError('Reorder Level must be a non-negative integer.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        name: form.name.trim(),
        sku: form.sku.trim(),
        category: form.category.trim(),
        description: form.description.trim(),
        unit_price: unitPrice,
        cost_price: costPrice,
        unit: form.unit,
        reorder_level: reorderLevel,
        supplier_name: form.supplier_name.trim(),
      })
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to save product.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Product' : 'Add Product'}
      description={
        isEdit
          ? 'Update product catalogue metadata.'
          : 'Add a new product to your catalogue.'
      }
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="product-form" loading={submitting}>
            Save Product
          </Button>
        </>
      }
    >
      <form id="product-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && <Alert variant="danger">{error}</Alert>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Product Name *"
            placeholder="e.g. Wireless Barcode Scanner"
            value={form.name}
            onChange={handleChange('name')}
            required
          />
          <Input
            label="SKU *"
            placeholder="e.g. SKU-101"
            value={form.sku}
            onChange={handleChange('sku')}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <Input
              label="Category *"
              list="product-category-suggestions"
              placeholder="e.g. Electronics"
              value={form.category}
              onChange={handleChange('category')}
              required
            />
            <datalist id="product-category-suggestions">
              {categories.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </div>
          <Select
            label="Unit of Measurement"
            value={form.unit}
            onChange={handleChange('unit')}
            placeholder=""
            options={UNIT_OPTIONS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="Selling Price (₹) *"
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={form.unit_price}
            onChange={handleChange('unit_price')}
            required
          />
          <Input
            label="Cost Price (₹) *"
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={form.cost_price}
            onChange={handleChange('cost_price')}
            required
          />
          <Input
            label="Reorder Level"
            type="number"
            min="0"
            step="1"
            value={form.reorder_level}
            onChange={handleChange('reorder_level')}
          />
        </div>

        <Input
          label="Supplier Name"
          placeholder="Optional supplier name"
          value={form.supplier_name}
          onChange={handleChange('supplier_name')}
        />

        <div className="space-y-1.5">
          <label htmlFor="product-description" className="block text-sm font-medium text-ink">
            Description
          </label>
          <textarea
            id="product-description"
            rows={2}
            placeholder="Optional product description"
            value={form.description}
            onChange={handleChange('description')}
            className="w-full p-3 text-sm bg-surface text-ink placeholder:text-muted/70 border border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {!isEdit && (
          <p className="text-xs text-muted bg-slate-50 border border-border rounded-lg px-3 py-2">
            Initial stock is set to 0. Stock movements can be recorded in Stage 7 (Inventory
            Management).
          </p>
        )}
      </form>
    </Modal>
  )
}
