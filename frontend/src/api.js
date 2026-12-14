const API_BASE_URL = 'http://localhost:8080/api'

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token')

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
  throw new Error(
    `HTTP ${response.status}: ${data.message || data.error || JSON.stringify(data)}`
  )
}

  return data
}

export default API_BASE_URL