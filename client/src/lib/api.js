export class ApiError extends Error {
  constructor(status, message, details = []) {
    super(message)
    this.status = status
    this.details = details
  }
  // Maps field errors from the API to { 'pickup.zip': 'Enter a 5-digit ZIP code' }
  get fields() {
    return Object.fromEntries(this.details.map((d) => [d.field, d.message]))
  }
}

async function request(method, url, body) {
  let res
  try {
    res = await fetch(url, {
      method,
      credentials: 'same-origin',
      headers: {
        'X-Requested-With': 'fetch',
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'We could not reach the server. Check your connection and try again.')
  }
  if (res.status === 204) return null
  // 502/503/504 come from a proxy when the API server itself is down.
  if ([502, 503, 504].includes(res.status)) {
    throw new ApiError(res.status, 'The booking server is not responding. Please try again in a moment.')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new ApiError(res.status, data.error?.message ?? 'Something went wrong. Please try again.', data.error?.details)
  }
  return data
}

export const api = {
  get: (url) => request('GET', url),
  post: (url, body = {}) => request('POST', url, body),
  patch: (url, body = {}) => request('PATCH', url, body),
}
