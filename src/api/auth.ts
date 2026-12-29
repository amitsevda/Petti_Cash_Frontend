import type { User } from '../types'
import { ApiError, apiGet, apiPost, USE_MOCK } from './client'

const mock = () => import('./mock')

/** The signed-in user, or null when nobody is signed in. */
export async function fetchCurrentUser(signal?: AbortSignal): Promise<User | null> {
  if (USE_MOCK) return (await mock()).currentUser()
  try {
    return await apiGet<User>('/auth/me', { signal })
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  }
}

/** Throws an ApiError with status 401 when the email or password is wrong. */
export async function login(email: string, password: string): Promise<User> {
  if (USE_MOCK) return (await mock()).login(email, password)
  const response = await apiPost('/auth/login', { email, password })
  return response.json() as Promise<User>
}

export async function logout(): Promise<void> {
  if (USE_MOCK) return (await mock()).logout()
  try {
    await apiPost('/auth/logout')
  } catch (error) {
    // 401 means the session had already ended, which is what we wanted.
    if (!(error instanceof ApiError && error.status === 401)) throw error
  }
}
