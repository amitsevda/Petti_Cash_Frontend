export const PERMISSIONS = [
  { id: 'dashboard:view', label: 'Dashboard', text: 'Open the dashboard page' },
  { id: 'access:view', label: 'Access Control', text: 'Open this page' },
  { id: 'disbursement:view', label: 'Disbursement', text: "Total and today's loans given" },
  { id: 'repayment:view', label: 'Repayment', text: "Total and today's repayments" },
  { id: 'registration:view', label: 'Registration', text: 'New and total users' },
  { id: 'emi:view', label: 'EMI', text: 'EMI due and upcoming payments' },
  { id: 'collection:view', label: 'Collection', text: 'Collection page, summary and efficiency' },
  { id: 'asset-quality:view', label: 'Asset Quality Report', text: 'Open the Asset Quality Report page' },
  { id: 'users:view', label: 'Users', text: 'Open the Users page' },
  { id: 'pending-users:view', label: 'Pending User Stuck', text: 'Open the Pending User Stuck page' },
  { id: 'manual-verification:view', label: 'Manual Verification', text: 'Open the Manual Verification page' },
  { id: 'customer-service:view', label: 'Customer Service', text: 'Open the Customer Service page' },
  { id: 'legal-cases:view', label: 'Legal Cases', text: 'Open the Legal Cases page' },
  { id: 'reports:view', label: 'Reports', text: 'Open the Reports page' },
  { id: 'settings:view', label: 'Settings', text: 'Open the Settings page' },
] as const

export type Permission = (typeof PERMISSIONS)[number]['id']

/**
 * What each role may see. This only controls the UI: the backend must check
 * the same permissions on every endpoint.
 */
export const ROLE_PERMISSIONS = {
  admin: [
    'dashboard:view',
    'access:view',
    'disbursement:view',
    'repayment:view',
    'registration:view',
    'emi:view',
    'collection:view',
    'asset-quality:view',
    'users:view',
    'pending-users:view',
    'manual-verification:view',
    'customer-service:view',
    'legal-cases:view',
    'reports:view',
    'settings:view',
  ],
  manager: [
    'dashboard:view',
    'disbursement:view',
    'repayment:view',
    'emi:view',
    'collection:view',
    'asset-quality:view',
    'users:view',
    'pending-users:view',
    'manual-verification:view',
    'customer-service:view',
    'legal-cases:view',
    'reports:view',
  ],
  collection: [
    'dashboard:view',
    'repayment:view',
    'emi:view',
    'collection:view',
    'legal-cases:view',
  ],
  support: [
    'dashboard:view',
    'registration:view',
    'users:view',
    'pending-users:view',
    'manual-verification:view',
    'customer-service:view',
  ],
} satisfies Record<string, Permission[]>

export type Role = keyof typeof ROLE_PERMISSIONS

export type RolePermissions = Record<Role, Permission[]>

export const ROLES = Object.keys(ROLE_PERMISSIONS) as Role[]

/** Admins always keep the Access Control, otherwise nobody could undo a change. */
export const isLocked = (role: Role, permission: Permission) =>
  role === 'admin' && permission === 'access:view'

export function hasPermission(
  role: Role,
  permission: Permission,
  table: RolePermissions = ROLE_PERMISSIONS,
): boolean {
  // An unknown role coming from the backend gets no access.
  const permissions: Permission[] | undefined = table[role]
  return permissions?.includes(permission) ?? false
}
