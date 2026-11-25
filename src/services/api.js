import axios from 'axios'

let API_BASE_URL = import.meta.env.VITE_API_BASE_URL
if (API_BASE_URL) {
  API_BASE_URL = API_BASE_URL.replace(/\/+$/, '')
}

const api = axios.create({ baseURL: API_BASE_URL })

export function makeApiError(message, status) {
  const error = new Error(message)
  error.isApiError = true
  error.status = status
  return error
}

export async function apiRequest(path, options = {}) {
  if (!API_BASE_URL) {
    throw makeApiError('API base URL is missing. Set VITE_API_BASE_URL in .env.', 0)
  }

  const method = options.method || 'GET'
  const body = options.body
  const token = options.token
  const signal = options.signal
  const onUnauthorized = options.onUnauthorized
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = 'Bearer ' + token

  let response
  try {
    response = await api.request({
      url: path,
      method: method,
      headers: headers,
      data: body,
      signal: signal,
      responseType: 'text',
      validateStatus: () => true,
    })
  } catch (error) {
    if (signal && signal.aborted) throw error
    throw makeApiError('Unable to reach the server. Check your connection and try again.', 0)
  }

  const responseText = response.data
  let data = null
  if (responseText) {
    try {
      data = JSON.parse(responseText)
    } catch {
      if (response.status >= 200 && response.status < 300) {
        throw makeApiError('The server returned invalid JSON.', response.status)
      }
    }
  }

  // Logout aborts the old session's requests before they can update the UI.
  if (signal && signal.aborted) throw makeApiError('Request canceled.', 0)

  if (token && response.status === 401 && onUnauthorized) onUnauthorized()

  if (response.status === 403) {
    throw makeApiError('Access denied.', 403)
  }

  if (response.status < 200 || response.status >= 300 || (data && data.success === false)) {
    let message = 'Request failed. Please try again.'
    if (response.status === 401) message = 'Invalid email or password.'
    if (data && data.message) message = data.message
    if (data && data.error && data.error.message) message = data.error.message
    throw makeApiError(message, response.status)
  }

  return data
}
