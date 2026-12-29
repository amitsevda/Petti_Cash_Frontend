import { ArrowLeft, Menu } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useLocation, useMatch, useSearchParams } from 'react-router'
import { USE_MOCK } from '../api/client'
import { findCard } from '../config/cards'
import { MENU } from '../config/menu'
import { useAuth } from '../context/auth'
import { useAsOf, useDashboard } from '../context/dashboard'
import { formatRange } from '../utils/dates'
import { formatAmount, formatCount } from '../utils/format'
import { getHeadline, getMetric, getPageDates, metricLabel, withoutPeriod } from '../utils/metrics'

/** Title and figures for the page being shown. Reads the URL, so it survives a page reload. */
function usePageInfo() {
  const { can } = useAuth()
  const { summary } = useDashboard()
  const asOf = useAsOf()
  const cardMatch = useMatch('/summary/:cardId')
  const metricMatch = useMatch('/summary/:cardId/:metricId')
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const menuItem = MENU.find((item) => item.path === pathname)

  const card = findCard((metricMatch ?? cardMatch)?.params.cardId)
  if (!card || !can(card.permission)) return { title: menuItem?.label ?? 'PettiCash' }

  const metricId = metricMatch?.params.metricId
  const { range, custom } = getPageDates(card, metricId, params, asOf)
  if (!metricId) {
    return {
      title: custom ? withoutPeriod(card.title) : card.title,
      parent: custom ? 'Custom dates' : card.headlineLabel,
      // The summary has no totals for custom dates; the table shows how many records match.
      figures: custom ? undefined : getHeadline(summary.data, card),
      range,
    }
  }
  const metric = card.metrics.find((item) => item.id === metricId)
  if (!metric) return { title: 'PettiCash' }
  return {
    title: metricLabel(metric, asOf, custom),
    parent: custom ? withoutPeriod(card.title) : card.title,
    figures: custom ? undefined : getMetric(summary.data, card, metricId),
    range,
  }
}

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')

export default function Header({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { user } = useAuth()
  const { title, parent, figures, range } = usePageInfo()

  useEffect(() => {
    document.title = title === 'PettiCash' ? title : `${title} · PettiCash`
  }, [title])

  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line bg-white/90 px-4 py-3 backdrop-blur sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open menu"
          className="rounded-xl border border-line p-2 lg:hidden"
        >
          <Menu className="size-5" />
        </button>
        {parent && (
          <Link
            to="/"
            aria-label="Back to dashboard"
            className="rounded-xl border border-line p-2 transition hover:-translate-x-0.5 hover:border-brand-cyan"
          >
            <ArrowLeft className="size-5" />
          </Link>
        )}
        <div className="min-w-0">
          {parent && <p className="text-xs text-muted">{parent}</p>}
          <h1 className="text-xl font-extrabold tracking-tight">{title}</h1>
        </div>
      </div>

      {(figures || range) && (
        <dl key={`${parent}/${title}`} className="flex animate-fade flex-wrap gap-2 text-sm">
          {figures?.count !== undefined && (
            <div className="flex gap-2 rounded-xl bg-canvas px-3 py-1.5">
              <dt className="text-muted">Count</dt>
              <dd className="font-bold tabular-nums">{formatCount(figures.count)}</dd>
            </div>
          )}
          {figures?.amount !== undefined && (
            <div className="flex gap-2 rounded-xl bg-canvas px-3 py-1.5">
              <dt className="text-muted">Amount</dt>
              <dd className="font-bold tabular-nums">{formatAmount(figures.amount)}</dd>
            </div>
          )}
          {range && (
            <div className="flex gap-2 rounded-xl bg-canvas px-3 py-1.5">
              <dt className="text-muted">{range.from === range.to ? 'Date' : 'Dates'}</dt>
              <dd className="font-bold">{formatRange(range)}</dd>
            </div>
          )}
        </dl>
      )}

      <div className="ml-auto flex items-center gap-3">
        {USE_MOCK && (
          <>
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
              Dummy data
            </span>
            {/* <label className="flex items-center gap-2 text-xs text-muted">
              View as
              <select
                value={user.role}
                onChange={(event) => previewRole(event.target.value as Role)}
                className="rounded-xl border border-line bg-white px-2 py-1.5 text-sm font-medium text-ink capitalize"
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </label> */}
          </>
        )}
        <div className="hidden items-center gap-3 sm:flex">
          <div className="text-right">
            <p className="text-sm font-semibold">{user.name}</p>
            <p className="text-xs text-muted capitalize">{user.role}</p>
          </div>
          <span
            className="brand-gradient grid size-10 place-items-center rounded-full text-sm font-bold text-white"
            aria-hidden
          >
            {initials(user.name)}
          </span>
        </div>
      </div>
    </header>
  )
}
