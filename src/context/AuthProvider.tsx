import { useEffect, useEffectEvent, useMemo, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { fetchCurrentUser, logout } from '../api/auth'
import { UNAUTHORIZED_EVENT, USE_MOCK } from '../api/client'
import ErrorMessage from '../components/ErrorMessage'
import {
  hasPermission,
  ROLE_PERMISSIONS,
  type Role,
  type RolePermissions,
} from '../config/access'
import { useQuery } from '../hooks/useQuery'
import Login from '../pages/Login'
import type { User } from '../types'
import { AuthContext, type AuthContextValue } from './auth'
import { loadDemoPermissions, saveDemoPermissions } from './demoPermissions'

const LOGIN_PATH = '/login'

/** Set once someone signs in or out; until then the user from the first request counts. */
interface Session {
  user: User | null
  endedBy?: 'user' | 'expiry'
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const { data, error, refresh } = useQuery('current-user', fetchCurrentUser)
  const [session, setSession] = useState<Session>()
  const location = useLocation()
  const signedIn = session ? session.user : data
  const [preview, setPreview] = useState<Role>()
  const [rolePermissions, setRolePermissions] = useState<RolePermissions>(() =>
    USE_MOCK ? loadDemoPermissions() : ROLE_PERMISSIONS,
  )

  const onUnauthorized = useEffectEvent(() => {
    if (signedIn) setSession({ user: null, endedBy: 'expiry' })
  })
  useEffect(() => {
    const listener = () => onUnauthorized()
    window.addEventListener(UNAUTHORIZED_EVENT, listener)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, listener)
  }, [])

  const value = useMemo<AuthContextValue | null>(() => {
    if (!signedIn) return null
    const user = USE_MOCK && preview ? { ...signedIn, role: preview } : signedIn
    return {
      user,
      signOut: async () => {
        await logout()
        setPreview(undefined)
        setSession({ user: null, endedBy: 'user' })
      },
      can: (permission) => hasPermission(user.role, permission, rolePermissions),
      previewRole: setPreview,
      rolePermissions,
      changeRolePermissions: USE_MOCK
        ? (next) => {
            setRolePermissions(next)
            saveDemoPermissions(next)
          }
        : undefined,
    }
  }, [signedIn, preview, rolePermissions])

  if (signedIn === undefined) {
    return (
      <div className="grid min-h-svh place-items-center p-6">
        {error ? (
          <ErrorMessage message={`Could not load your account. ${error}`} onRetry={refresh} />
        ) : (
          <div role="status" className="flex flex-col items-center gap-4">
            <span
              className="brand-gradient grid size-16 animate-breathe place-items-center rounded-3xl text-3xl font-extrabold text-white shadow-brand"
              aria-hidden
            >
              P
            </span>
            <p className="text-sm font-medium text-muted">Loading…</p>
          </div>
        )}
      </div>
    )
  }

  const atLogin = location.pathname === LOGIN_PATH
  if (!value) {
    if (!atLogin) {
      // Come back to this page after signing in, unless the person chose to leave.
      const from =
        session?.endedBy === 'user' ? undefined : `${location.pathname}${location.search}`
      return <Navigate to={LOGIN_PATH} replace state={{ from }} />
    }
    return (
      <Login
        expired={session?.endedBy === 'expiry'}
        onSignedIn={(user) => setSession({ user })}
      />
    )
  }
  if (atLogin) {
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={from ?? '/'} replace />
  }

  return <AuthContext value={value}>{children}</AuthContext>
}
