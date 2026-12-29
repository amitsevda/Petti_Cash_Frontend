import { createContext, useContext } from 'react'
import type { Permission, Role, RolePermissions } from '../config/access'
import type { User } from '../types'

export interface AuthContextValue {
  user: User
  /** Rejects when the backend could not end the session */
  signOut: () => Promise<void>
  can: (permission: Permission) => boolean
  /** Dummy-data mode only: preview the panel as another role */
  previewRole: (role: Role) => void
  rolePermissions: RolePermissions
  /** Dummy-data mode only: saved in this browser. Undefined when the real API is on. */
  changeRolePermissions?: (next: RolePermissions) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
