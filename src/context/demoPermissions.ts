import {
  isLocked,
  PERMISSIONS,
  ROLE_PERMISSIONS,
  ROLES,
  type RolePermissions,
} from '../config/access'

/** Role changes made in dummy-data mode. The real API never reads or uses these. */
const KEY = 'petticash:demo-role-permissions:v2'

export function loadDemoPermissions(): RolePermissions {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (!saved || typeof saved !== 'object') return ROLE_PERMISSIONS
    const table: RolePermissions = { ...ROLE_PERMISSIONS }
    for (const role of ROLES) {
      const list = (saved as Record<string, unknown>)[role]
      if (!Array.isArray(list)) continue
      table[role] = PERMISSIONS.map((item) => item.id).filter(
        (id) => list.includes(id) || isLocked(role, id),
      )
    }
    return table
  } catch {
    return ROLE_PERMISSIONS
  }
}

export function saveDemoPermissions(table: RolePermissions) {
  try {
    localStorage.setItem(KEY, JSON.stringify(table))
  } catch {
    // Storage is blocked or full: the change still applies until the page is reloaded.
  }
}
