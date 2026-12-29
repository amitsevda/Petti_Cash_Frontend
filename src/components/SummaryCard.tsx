import { ArrowUpRight, ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import type { CardConfig } from '../config/cards'
import { useAsOf, useDashboard } from '../context/dashboard'
import type { Metric } from '../types'
import { formatAmount, formatAmountShort, formatCount } from '../utils/format'
import { getHeadline, getMetric, pagePath } from '../utils/metrics'
import AnimatedNumber from './AnimatedNumber'

const PART_COLORS = ['bg-series-1', 'bg-series-2', 'bg-series-3']

const size = (metric?: Metric) => metric?.amount ?? metric?.count ?? 0

interface Props {
  card: CardConfig
  /** Position on the page, used to stagger the entrance */
  index: number
  className?: string
}

export default function SummaryCard({ card, index, className = '' }: Props) {
  const { summary } = useDashboard()
  const asOf = useAsOf()
  const headline = getHeadline(summary.data, card)
  const Icon = card.icon
  const pending = summary.loading && !summary.data
  const delay = index * 60

  // A single-metric headline is already shown on top, so it is not repeated below.
  const rows = card.metrics.filter(
    (metric) => !(card.headline.length === 1 && card.headline[0] === metric.id),
  )

  // The share bar: what the headline is made of, or the metrics it compares.
  // The rows below act as its legend.
  const partIds = card.comparison ?? card.breakdown ?? card.headline
  const parts = partIds.map((id) => size(getMetric(summary.data, card, id)))
  const total = parts.reduce((sum, part) => sum + part, 0)
  const showShare = partIds.length > 1 && total > 0

  return (
    <article
      style={{ animationDelay: `${delay}ms` }}
      className={`group/card @container relative flex animate-rise flex-col rounded-3xl border border-line bg-white p-5 shadow-card transition duration-300 ease-out-soft hover:-translate-y-1 hover:border-brand-cyan/50 hover:shadow-lift ${className}`}
    >
      <div className="flex items-center gap-3">
        <span className="brand-gradient grid size-11 shrink-0 place-items-center rounded-2xl text-white shadow-brand transition duration-300 ease-out-soft group-hover/card:scale-110 group-hover/card:-rotate-6">
          <Icon className="size-5" aria-hidden />
        </span>
        <h3 className="flex-1 font-bold">
          {/* The ::after covers the card, which makes all of it clickable */}
          <Link to={pagePath(card, undefined, asOf)} className="after:absolute after:inset-0 after:rounded-3xl">
            {card.title}
          </Link>
        </h3>
        <ArrowUpRight
          className="size-5 text-slate-300 transition duration-300 group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5 group-hover/card:text-brand-indigo"
          aria-hidden
        />
      </div>

      <div className="mt-5 mb-4 min-h-16">
        {pending ? (
          <div className="skeleton h-9 w-40" />
        ) : (
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span
              className="text-3xl font-extrabold tracking-tight"
              title={headline?.amount === undefined ? undefined : formatAmount(headline.amount)}
            >
              {headline?.amount !== undefined ? (
                <AnimatedNumber value={headline.amount} format={formatAmountShort} />
              ) : headline?.count !== undefined ? (
                <AnimatedNumber value={headline.count} format={formatWhole} />
              ) : (
                '—'
              )}
            </span>
            {headline?.amount !== undefined && headline.count !== undefined && (
              <span className="text-sm font-semibold text-muted">
                {formatCount(headline.count)} count
              </span>
            )}
          </p>
        )}
        <p className="mt-1 text-xs text-muted">
          {card.headlineLabel}
          {headline?.period && ` (${headline.period})`}
        </p>
      </div>

      {partIds.length > 1 && (
        <div className="mb-3 h-2" aria-hidden>
          {pending && <div className="skeleton h-2" />}
          {showShare && (
            <div
              className="flex h-2 origin-left animate-grow-x gap-0.5 overflow-hidden rounded-full"
              style={{ animationDelay: `${delay + 150}ms` }}
            >
              {parts.map(
                (part, partIndex) =>
                  part > 0 && (
                    <span
                      key={partIds[partIndex]}
                      className={`${PART_COLORS[partIndex]} transition-[flex-grow] duration-700`}
                      style={{ flexGrow: part / total, flexBasis: 0 }}
                    />
                  ),
              )}
            </div>
          )}
        </div>
      )}

      <ul className="-mx-2 border-t border-line pt-2 @md:grid @md:grid-cols-2 @md:gap-x-4">
        {rows.map((row) => {
          const metric = getMetric(summary.data, card, row.id)
          const partIndex = partIds.length > 1 ? partIds.indexOf(row.id) : -1
          const details = [
            metric?.period,
            showShare && !card.comparison && partIndex >= 0 && metric
              ? `${((size(metric) / total) * 100).toFixed(1)}%`
              : undefined,
          ].filter(Boolean)
          return (
            <li key={row.id} className="@md:only:col-span-2">
              <Link
                to={pagePath(card, row.id, asOf)}
                className="group relative z-10 flex h-full items-center gap-2.5 rounded-xl px-2 py-2 transition-colors hover:bg-canvas"
              >
                <span
                  className={`size-2.5 shrink-0 rounded-full transition-transform group-hover:scale-125 ${PART_COLORS[partIndex] ?? 'bg-slate-300'}`}
                  aria-hidden
                />
                <span className="min-w-0 flex-1 text-sm font-medium">
                  {row.label}
                  {details.length > 0 && (
                    <span className="block text-xs text-muted">{details.join(' · ')}</span>
                  )}
                </span>
                <span className="text-right text-sm tabular-nums">
                  {pending && <span className="skeleton block h-4 w-20" />}
                  {!pending && !metric && '—'}
                  {metric?.amount !== undefined && (
                    <span className="block font-bold">{formatAmount(metric.amount)}</span>
                  )}
                  {metric?.count !== undefined && (
                    <span
                      className={
                        metric.amount === undefined ? 'font-bold' : 'block text-xs text-muted'
                      }
                    >
                      {formatCount(metric.count)}
                      {metric.amount !== undefined && ' count'}
                    </span>
                  )}
                </span>
                <ChevronRight
                  className="size-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-indigo"
                  aria-hidden
                />
              </Link>
            </li>
          )
        })}
      </ul>
    </article>
  )
}

const formatWhole = (value: number) => formatCount(Math.round(value))
