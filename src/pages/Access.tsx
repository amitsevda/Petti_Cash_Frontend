import { Check, Minus, RotateCcw } from 'lucide-react'
import Switch from '../components/Switch'
import {
  isLocked,
  PERMISSIONS,
  ROLE_PERMISSIONS,
  ROLES,
  type Permission,
  type Role,
} from '../config/access'
import { useAuth } from '../context/auth'

export default function Access() {
  const { user, rolePermissions, changeRolePermissions } = useAuth()

  const toggle = (role: Role, permission: Permission, allowed: boolean) => {
    const others = rolePermissions[role].filter((id) => id !== permission)
    changeRolePermissions?.({
      ...rolePermissions,
      [role]: allowed ? [...others, permission] : others,
    })
  }

  const changed = ROLES.some((role) =>
    PERMISSIONS.some(
      ({ id }) =>
        rolePermissions[role].includes(id) !==
        (ROLE_PERMISSIONS[role] as Permission[]).includes(id),
    ),
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-lg font-bold">Who can see what</h2>
          <p className="mt-1 text-sm text-muted">
            {changeRolePermissions
              ? 'Turn a section on or off for a role. With dummy data, changes apply right away and are saved in this browser only. Use “View as” above to check the result.'
              : 'The sections each role can open.'}
          </p>
        </div>
        {changeRolePermissions && (
          <button
            type="button"
            disabled={!changed}
            onClick={() => changeRolePermissions(ROLE_PERMISSIONS)}
            className="flex items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-2 text-sm font-semibold transition hover:border-brand-cyan active:scale-95 disabled:opacity-50"
          >
            <RotateCcw className="size-4" aria-hidden />
            Reset to default
          </button>
        )}
      </div>

      <div className="animate-rise overflow-x-auto rounded-3xl border border-line bg-white shadow-card">
        <table className="w-full text-sm">
          <thead className="border-b border-line bg-canvas/60">
            <tr>
              <th scope="col" className="px-5 py-4 text-left text-xs font-semibold text-muted">
                Section
              </th>
              {ROLES.map((role) => (
                <th key={role} scope="col" className="px-5 py-4 text-center">
                  <span className="block font-bold capitalize">{role}</span>
                  <span className="block text-xs font-medium whitespace-nowrap text-muted">
                    {rolePermissions[role].length} of {PERMISSIONS.length}
                    {role === user.role && ' · you'}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {PERMISSIONS.map((permission, index) => (
              <tr
                key={permission.id}
                className="animate-rise transition-colors hover:bg-canvas"
                style={{ animationDelay: `${index * 45}ms` }}
              >
                <th scope="row" className="min-w-44 px-5 py-4 text-left">
                  <span className="block font-semibold">{permission.label}</span>
                  <span className="block text-xs font-normal text-muted">{permission.text}</span>
                </th>
                {ROLES.map((role) => {
                  const allowed = rolePermissions[role].includes(permission.id)
                  const locked = isLocked(role, permission.id)
                  return (
                    <td key={role} className="px-5 py-4 text-center">
                      {changeRolePermissions ? (
                        <Switch
                          label={`${permission.label} for ${role}`}
                          checked={allowed}
                          disabled={locked}
                          title={locked ? 'Admins always keep the Access Control' : undefined}
                          onChange={(next) => toggle(role, permission.id, next)}
                        />
                      ) : allowed ? (
                        <>
                          <Check className="mx-auto size-5 text-emerald-700" aria-hidden />
                          <span className="sr-only">Allowed</span>
                        </>
                      ) : (
                        <>
                          <Minus className="mx-auto size-5 text-slate-400" aria-hidden />
                          <span className="sr-only">Not allowed</span>
                        </>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
