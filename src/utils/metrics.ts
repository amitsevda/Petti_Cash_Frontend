import type { CardConfig, MetricConfig } from '../config/cards'
import type { DashboardSummary, Metric } from '../types'
import { monthName, parseRange, periodRange, type DateRange } from './dates'

const sum = (values: (number | undefined)[]) => {
  const present = values.filter((value) => value !== undefined)
  return present.length ? present.reduce((total, value) => total + value, 0) : undefined
}

export function getMetric(
  summary: DashboardSummary | undefined,
  card: CardConfig,
  metricId: string,
): Metric | undefined {
  return summary?.cards[card.id]?.[metricId]
}

/** The card's big figure: its headline metrics added together. */
export function getHeadline(
  summary: DashboardSummary | undefined,
  card: CardConfig,
): Metric | undefined {
  const metrics = card.headline
    .map((id) => getMetric(summary, card, id))
    .filter((metric) => metric !== undefined)
  if (!metrics.length) return undefined
  return {
    count: sum(metrics.map((metric) => metric.count)),
    amount: sum(metrics.map((metric) => metric.amount)),
    period: metrics.length === 1 ? metrics[0].period : undefined,
  }
}

/** Drops the words that stop being true once other dates are picked: "Today's Repayment" -> "Repayment" */
export const withoutPeriod = (label: string) => label.replace(/^(\{month\}|Today's) /, '')

/** The metric's name on its own page, e.g. "November Repayment", or "Repayment" for custom dates */
export function metricLabel(metric: MetricConfig, asOf: string, custom = false): string {
  const label = metric.pageLabel ?? metric.label
  if (custom) return withoutPeriod(label)
  return metric.period
    ? label.replace('{month}', monthName(periodRange(metric.period, asOf).from))
    : label
}

/** Days covered by one metric, or by the headline without an id. Undefined = since inception. */
export function getRange(
  card: CardConfig,
  metricId: string | undefined,
  asOf: string,
): DateRange | undefined {
  const ids = metricId ? [metricId] : card.headline
  const ranges = card.metrics
    .filter((metric) => ids.includes(metric.id))
    .map((metric) => metric.period && periodRange(metric.period, asOf))
    .filter((range) => range !== undefined)
  if (ranges.length < ids.length) return undefined
  return {
    from: ranges.map((range) => range.from).sort()[0],
    to: ranges.map((range) => range.to).sort()[ranges.length - 1],
  }
}

/** The dates a page shows: those in the URL, otherwise the figure's own period. */
export function getPageDates(
  card: CardConfig,
  metricId: string | undefined,
  params: URLSearchParams,
  asOf: string,
) {
  const defaultRange = getRange(card, metricId, asOf)
  const range = parseRange(params.get('from'), params.get('to')) ?? defaultRange
  const custom = range?.from !== defaultRange?.from || range?.to !== defaultRange?.to
  return { range, defaultRange, custom }
}

/**
 * Link to a figure's page, with its dates in the URL. Without a metric it opens the headline,
 * which has a page of its own only when it adds several metrics together.
 */
export function pagePath(
  card: CardConfig,
  metricId: string | undefined,
  asOf: string,
  range = getRange(card, metricId, asOf),
): string {
  const id = metricId ?? (card.headline.length === 1 ? card.headline[0] : undefined)
  const path = id ? `/summary/${card.id}/${id}` : `/summary/${card.id}`
  return range ? `${path}?${new URLSearchParams({ from: range.from, to: range.to })}` : path
}

/** Principal collected as a percentage of principal due; null when nothing was due. */
export function collectionEfficiency(principalCollected: number, principalDue: number) {
  return principalDue > 0 ? (principalCollected / principalDue) * 100 : null
}
