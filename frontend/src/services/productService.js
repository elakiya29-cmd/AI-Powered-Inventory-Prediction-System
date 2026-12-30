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

export async function createProduct(payload) {
  try {
    const res = await api.post('/api/products', payload)
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to create product.'))
  }
}

export async function getProducts(params = {}) {
  try {
    const res = await api.get('/api/products', { params })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load products.'))
  }
}

export async function getProduct(productId) {
  try {
    const res = await api.get(`/api/products/${productId}`)
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load product details.'))
  }
}

export async function updateProduct(productId, payload) {
  try {
    const res = await api.patch(`/api/products/${productId}`, payload)
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to update product.'))
  }
}

export async function archiveProduct(productId) {
  try {
    const res = await api.delete(`/api/products/${productId}`)
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to archive product.'))
  }
}

export async function restoreProduct(productId) {
  try {
    const res = await api.post(`/api/products/${productId}/restore`)
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to restore product.'))
  }
}

export async function getProductSummary() {
  try {
    const res = await api.get('/api/products/summary')
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load product summary.'))
  }
}
