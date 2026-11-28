/**
 * Small fetch wrapper for the Express API.
 * - Same-origin `/api/...` URLs: Express serves the built app, and in development
 *   Vite proxies /api to the backend (see vite.config.js).
 * - Non-2xx responses become an ApiError with the server's message, HTTP status,
 *   and optional per-field `details` for validation errors.
 */
export class ApiError extends Error {
  constructor(message, { status = 0, details = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

const NETWORK_MESSAGE = 'Cannot reach the server. Make sure the backend is running, then try again.'

export async function request(path, { method = 'GET', body, query, signal } = {}) {
  let url = `/api${path}`
  if (query) {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') params.set(key, value)
    }
    const qs = params.toString()
    if (qs) url += `?${qs}`
  }

  let response
  try {
    response = await fetch(url, {
      method,
      headers: body === undefined ? { Accept: 'application/json' } : { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(NETWORK_MESSAGE)
  }

  const isJson = response.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await response.json().catch(() => null) : null

  if (!response.ok) {
    const fallback =
      response.status >= 500
        ? 'The server had a problem completing the request. Please try again.'
        : `Request failed (${response.status}).`
    throw new ApiError(data?.error || fallback, { status: response.status, details: data?.details ?? null })
  }

  return data
}

/** Encode values used inside a URL path, e.g. "CIS 3339" -> "CIS%203339". */
export const encode = (value) => encodeURIComponent(String(value))
