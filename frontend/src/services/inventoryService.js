import api from './api'

function extractErrorMessage(error, fallback = 'An unexpected error occurred.') {
  const detail = error?.response?.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg
  if (error?.message === 'Network Error') {
    return 'Unable to reach the server. Please check that the backend is running.'
  }
  return fallback
}

export function generateIdempotencyKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `sp-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export async function getInventory(params = {}) {
  try {
    const res = await api.get('/api/inventory', { params })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load inventory.'))
  }
}

export async function getInventorySummary() {
  try {
    const res = await api.get('/api/inventory/summary')
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load inventory summary.'))
  }
}

export async function getLowStockProducts() {
  try {
    const res = await api.get('/api/inventory/low-stock')
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load low stock products.'))
  }
}

export async function getOutOfStockProducts() {
  try {
    const res = await api.get('/api/inventory/out-of-stock')
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load out of stock products.'))
  }
}

export async function getStockMovements(params = {}) {
  try {
    const res = await api.get('/api/inventory/movements', { params })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load stock movements.'))
  }
}

export async function getProductStockHistory(productId, params = {}) {
  try {
    const res = await api.get(`/api/inventory/products/${productId}/history`, { params })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load product stock history.'))
  }
}

export async function stockIn(payload) {
  try {
    const res = await api.post('/api/inventory/stock-in', payload)
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to record stock in.'))
  }
}

export async function stockOut(payload) {
  try {
    const res = await api.post('/api/inventory/stock-out', payload)
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to record stock out.'))
  }
}

export async function adjustStock(payload) {
  try {
    const res = await api.post('/api/inventory/adjustment', payload)
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to adjust stock.'))
  }
}
