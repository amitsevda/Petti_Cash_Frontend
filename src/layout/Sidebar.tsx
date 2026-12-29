import { LogOut, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { MENU, type MenuItem } from '../config/menu'
import { useAuth } from '../context/auth'

interface Props {
  open: boolean
  onClose: () => void
}

const isActive = (item: MenuItem, pathname: string) =>
  pathname === item.path ||
  (item.path !== '/' && pathname.startsWith(`${item.path}/`)) ||
  (item.alsoActiveOn !== undefined && pathname.startsWith(`${item.alsoActiveOn}/`))

export default function Sidebar({ open, onClose }: Props) {
  const { can, signOut } = useAuth()
  const [signOutState, setSignOutState] = useState<'idle' | 'busy' | 'failed'>('idle')
  const { pathname } = useLocation()
  const items = MENU.filter((item) => can(item.permission))
  const activeIndex = items.findIndex((item) => isActive(item, pathname))

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  const handleSignOut = async () => {
    setSignOutState('busy')
    try {
      await signOut()
    } catch {
      setSignOutState('failed')
    }
  }

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 animate-fade bg-ink/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-hidden border-r border-line bg-linear-to-b from-cyan-100 via-blue-50 to-fuchsia-50 p-5 transition-[translate,visibility] duration-300 ease-out-soft lg:visible lg:translate-x-0 ${
          open ? 'visible translate-x-0' : 'invisible -translate-x-full'
        }`}
      >
        <div className="mb-6 flex items-center gap-3">
          <span
            className="grid size-11 place-items-center rounded-2xl bg-white shadow-card"
            aria-hidden
          >
            <span className="brand-text text-2xl font-extrabold">P</span>
          </span>
          <span className="brand-text text-xl font-extrabold tracking-tight">PettiCash</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="ml-auto rounded-lg p-1.5 lg:hidden"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav aria-label="Main menu" className="-mx-5 min-h-0 flex-1 overflow-y-auto px-5 py-1">
          <ul className="relative space-y-1">
            {/* Slides to the active item: each item is 2.75rem tall plus a 0.25rem gap */}
            {activeIndex >= 0 && (
              <li
                role="presentation"
                className="brand-gradient absolute inset-x-0 top-0 h-11 rounded-xl shadow-brand transition-transform duration-500 ease-out-soft"
                style={{ transform: `translateY(${activeIndex * 3}rem)` }}
              />
            )}
            {items.map((item, index) => {
              const active = index === activeIndex
              const Icon = item.icon
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={onClose}
                    aria-current={pathname === item.path ? 'page' : undefined}
                    className={`relative flex h-11 items-center gap-3 rounded-xl px-4 text-sm font-semibold transition-colors duration-300 ${
                      active
                        ? 'text-white'
                        : 'text-muted hover:bg-white/70 hover:text-ink'
                    }`}
                  >
                    <Icon className="size-5" aria-hidden />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="space-y-4 pt-4">
          {signOutState === 'failed' && (
            <p role="alert" className="text-xs font-medium text-red-700">
              Could not log you out. You are still logged in, please try again.
            </p>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signOutState === 'busy'}
            className="flex h-11 w-full items-center gap-3 rounded-xl px-4 text-sm font-semibold text-muted transition-colors duration-300 hover:bg-white/70 hover:text-ink disabled:opacity-60"
          >
            <LogOut className="size-5" aria-hidden />
            {signOutState === 'busy' ? 'Logging out…' : 'Logout'}
          </button>
          <p className="text-xs text-muted">© PettiCash</p>
        </div>
      </aside>
    </>
  )
}
