import { Link, Navigate, useParams, useSearchParams } from 'react-router'
import ErrorMessage from '../components/ErrorMessage'
import Message from '../components/Message'
import RecordsTable from '../components/RecordsTable'
import RequirePermission from '../components/RequirePermission'
import { findCard } from '../config/cards'
import { useAuth } from '../context/auth'
import { useAsOf, useDashboard } from '../context/dashboard'
import { getPageDates, metricLabel, pagePath } from '../utils/metrics'

export default function Summary() {
  const { cardId, metricId } = useParams()
  const [params] = useSearchParams()
  const { user } = useAuth()
  const { summary } = useDashboard()
  const asOf = useAsOf()
  const card = findCard(cardId)

  if (!card || (metricId && !card.metrics.some((metric) => metric.id === metricId))) {
    return <Message title="Page not found" text="This summary does not exist." />
  }
  if (!metricId && card.headline.length === 1) {
    return <Navigate to={pagePath(card, undefined, asOf)} replace />
  }

  const { range, defaultRange, custom } = getPageDates(card, metricId, params, asOf)
  // Tabs without a period of their own keep the dates that were picked.
  const kept = defaultRange ? undefined : range

  const tabs = card.metrics.map((metric) => ({
    id: metric.id as string | undefined,
    label: metricLabel(metric, asOf, custom && metric.id === metricId),
    path: pagePath(card, metric.id, asOf, kept),
  }))
  if (card.headline.length > 1) {
    tabs.unshift({
      id: undefined,
      label: custom && !metricId && defaultRange ? 'Custom dates' : card.headlineLabel,
      path: pagePath(card, undefined, asOf, kept),
    })
  }

  return (
    <RequirePermission permission={card.permission}>
      <div className="space-y-6">
        {summary.error && <ErrorMessage message={summary.error} onRetry={summary.refresh} />}
        <nav aria-label={card.title} className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <Link
              key={tab.path}
              to={tab.path}
              aria-current={tab.id === metricId ? 'page' : undefined}
              className={`rounded-2xl px-4 py-2.5 text-sm font-semibold transition active:scale-95 ${
                tab.id === metricId
                  ? 'brand-gradient text-white shadow-brand'
                  : 'border border-line bg-white text-muted hover:-translate-y-0.5 hover:border-brand-cyan hover:text-ink'
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
        {/* The key resets the table when another figure or role is opened */}
        <RecordsTable
          key={`${user.role}/${card.id}/${metricId}`}
          card={card}
          metricId={metricId}
        />
      </div>
    </RequirePermission>
  )
}
