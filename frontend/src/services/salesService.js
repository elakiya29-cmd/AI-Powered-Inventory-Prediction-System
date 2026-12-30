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

export async function createSale(payload) {
  try {
    const res = await api.post('/api/sales', payload)
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to record sale.'))
  }
}

export async function getSales(params = {}) {
  try {
    const res = await api.get('/api/sales', { params })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load sales.'))
  }
}

export async function getSale(saleId) {
  try {
    const res = await api.get(`/api/sales/${saleId}`)
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load sale details.'))
  }
}

export async function getSalesSummary(days = 30) {
  try {
    const res = await api.get('/api/sales/summary', { params: { days } })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load sales summary.'))
  }
}

export async function getSalesChart(range = '30d') {
  try {
    const res = await api.get('/api/sales/chart', { params: { range } })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load sales chart.'))
  }
}

export async function getTopSellingProducts(limit = 5) {
  try {
    const res = await api.get('/api/sales/top-products', { params: { limit } })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load top selling products.'))
  }
}

export async function getProductSalesHistory(productId, days = 30) {
  try {
    const res = await api.get(`/api/sales/products/${productId}/history`, { params: { days } })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load product sales history.'))
  }
}

export async function cancelSale(saleId, reason) {
  try {
    const res = await api.post(`/api/sales/${saleId}/cancel`, { reason })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to cancel sale.'))
  }
}
