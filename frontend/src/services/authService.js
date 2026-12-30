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

export async function register({ fullName, email, password }) {
  try {
    const res = await api.post('/api/auth/register', {
      full_name: fullName,
      email,
      password,
    })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Registration failed.'))
  }
}

export async function login({ email, password }) {
  try {
    const res = await api.post('/api/auth/login', { email, password })
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Invalid email or password.'))
  }
}

export async function getCurrentUser() {
  const res = await api.get('/api/auth/me')
  return res.data
}

export async function logout() {
  try {
    const res = await api.post('/api/auth/logout')
    return res.data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Logout failed.'))
  }
}
