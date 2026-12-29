/** Dummy data is on until VITE_USE_MOCK=false is set (see .env.example). */
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

const BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? '/api'

/** Fired on window when the backend answers 401, so an expired session leads to the login page. */
export const UNAUTHORIZED_EVENT = 'petticash:unauthorized'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message = `Request failed (${status})`) {
    super(message)
    this.status = status
  }
}

async function request(path: string, init: RequestInit): Promise<Response> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: { Accept: 'application/json', ...init.headers },
    // Sends the session cookie. If the backend uses bearer tokens, add the header here.
    credentials: 'include',
  })
  if (response.status === 401) window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
  if (!response.ok) throw new ApiError(response.status)
  return response
}

export async function apiGet<T>(
  path: string,
  options: { params?: Record<string, string | number | undefined>; signal?: AbortSignal } = {},
): Promise<T> {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(options.params ?? {})) {
    if (value !== undefined && value !== '') query.set(key, String(value))
  }
  const queryString = query.size ? `?${query}` : ''
  const response = await request(`${path}${queryString}`, { signal: options.signal })
  return response.json() as Promise<T>
}

/** Returns the raw response, because some endpoints answer without a body. */
export function apiPost(path: string, body?: unknown): Promise<Response> {
  return request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  })
}
