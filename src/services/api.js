const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiRequest(path, { method = 'GET', body, token, signal, onUnauthorized } = {}) {
  if (!API_BASE_URL) {
    throw new ApiError('API base URL is missing. Set VITE_API_BASE_URL in .env.', 0)
  }

  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ApiError('Unable to reach the server. Check your connection and try again.', 0)
  }

  const responseText = await response.text()
  let data = null
  if (responseText) {
    try {
      data = JSON.parse(responseText)
    } catch {
      if (response.ok) {
        throw new ApiError('The server returned invalid JSON.', response.status)
      }
    }
  }

  // Logout aborts the old session's requests before they can update the UI.
  if (signal?.aborted) throw new ApiError('Request canceled.', 0)

  if (token && response.status === 401) onUnauthorized?.()

  if (response.status === 403) {
    throw new ApiError('Access denied.', 403)
  }

  if (!response.ok || data?.success === false) {
    const message = data?.error?.message || data?.message ||
      (response.status === 401 ? 'Invalid email or password.' : 'Request failed. Please try again.')
    throw new ApiError(message, response.status)
  }

  return data
}
