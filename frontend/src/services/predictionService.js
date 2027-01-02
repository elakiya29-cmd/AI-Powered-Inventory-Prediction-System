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

export async function getForecastDataSummary(productId, historicalWindowDays = 30) {
  try {
    const res = await api.get(`/api/predictions/data-summary/${productId}`, {
      params: { historical_window_days: historicalWindowDays },
    })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load historical data summary.'))
  }
}

export async function generatePrediction(payload) {
  try {
    const res = await api.post('/api/predictions/generate', payload, {
      timeout: 45000,
    })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to generate AI prediction.'))
  }
}

export async function getPredictions(params = {}) {
  try {
    const res = await api.get('/api/predictions', { params })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load prediction history.'))
  }
}

export async function getPrediction(predictionId) {
  try {
    const res = await api.get(`/api/predictions/${predictionId}`)
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load prediction details.'))
  }
}

export async function getLatestPrediction(productId) {
  try {
    const res = await api.get(`/api/predictions/latest/${productId}`)
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'No saved prediction found.'))
  }
}

export async function getPredictionSummary() {
  try {
    const res = await api.get('/api/predictions/summary')
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load prediction summary.'))
  }
}
