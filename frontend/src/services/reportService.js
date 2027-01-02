import api from './api'

function extractErrorMessage(error, fallback = 'Failed to load report.') {
  const detail = error?.response?.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg
  if (error?.message === 'Network Error') {
    return 'Unable to reach the server. Please check that the backend is running.'
  }
  return fallback
}

export async function getOverviewReport(params = {}) {
  try {
    const res = await api.get('/api/reports/overview', { params })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load overview report.'))
  }
}

export async function getSalesReport(params = {}) {
  try {
    const res = await api.get('/api/reports/sales', { params })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load sales report.'))
  }
}

export async function getSalesTrends(params = {}) {
  try {
    const res = await api.get('/api/reports/sales/trends', { params })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load sales trends.'))
  }
}

export async function getProfitReport(params = {}) {
  try {
    const res = await api.get('/api/reports/profit', { params })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load profit report.'))
  }
}

export async function getProductReport(params = {}) {
  try {
    const res = await api.get('/api/reports/products', { params })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load product report.'))
  }
}

export async function getCategoryReport(params = {}) {
  try {
    const res = await api.get('/api/reports/categories', { params })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load category report.'))
  }
}

export async function getInventoryReport(params = {}) {
  try {
    const res = await api.get('/api/reports/inventory', { params })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load inventory report.'))
  }
}

export async function getStockMovementReport(params = {}) {
  try {
    const res = await api.get('/api/reports/stock-movements', { params })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load stock movement report.'))
  }
}

export async function getStockAlertsReport() {
  try {
    const res = await api.get('/api/reports/stock-alerts')
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load stock alerts report.'))
  }
}

export async function getPredictionReport(params = {}) {
  try {
    const res = await api.get('/api/reports/predictions', { params })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load AI prediction report.'))
  }
}

export async function exportReport({ reportType, format, preset, startDate, endDate }) {
  try {
    const res = await api.get('/api/reports/export', {
      params: {
        report_type: reportType,
        format,
        preset,
        start_date: startDate,
        end_date: endDate,
      },
      responseType: 'blob',
    })
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    const today = new Date().toISOString().slice(0, 10)
    link.href = url
    link.setAttribute('download', `stockpilot-${reportType}-report-${today}.${format}`)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to export report.'))
  }
}
