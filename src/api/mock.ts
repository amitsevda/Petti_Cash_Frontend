/** Dummy backend. Delete this file once the real API is connected. */
import { ROLES, type Role } from '../config/access'
import { findCard, type CardId } from '../config/cards'
import { DEMO_PASSWORD, demoEmail } from '../config/demo'
import type {
  CollectionRow,
  DashboardSummary,
  Metric,
  Paginated,
  SummaryQuery,
  SummaryRecord,
  User,
} from '../types'
import { addDays, fromDay, periodRange, toDay, type DateRange } from '../utils/dates'
import { formatMonth } from '../utils/format'
import { metricLabel } from '../utils/metrics'
import { ApiError } from './client'

const DAY = 86_400_000

const respond = <T>(value: T) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(value), 400))

const monthKey = (offset: number) => {
  const now = new Date()
  const date = new Date(now.getFullYear(), now.getMonth() + offset, 1)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function buildCards(): Record<CardId, Record<string, Metric>> {
  const current = formatMonth(monthKey(0))
  const previous = formatMonth(monthKey(-1))
  return {
    'total-disbursement': {
      'new-loans': { count: 8420, amount: 126300000 },
      'repeat-loans': { count: 5310, amount: 106200000 },
    },
    'total-repayments': {
      principal: { amount: 232500000 },
      interest: { amount: 41850000 },
    },
    'total-registrations': {
      android: { count: 38640 },
      ios: { count: 6215 },
      web: { count: 9480 },
    },
    'todays-disbursement': {
      'new-loans': { count: 18, amount: 288000 },
      'repeat-loans': { count: 12, amount: 252000 },
      'previous-new-loans': { count: 455, amount: 7052500, period: previous },
      'previous-repeat-loans': { count: 301, amount: 6170500, period: previous },
    },
    'todays-repayment': {
      today: { count: 43, amount: 453000 },
      'current-month': { count: 1126, amount: 11823000, period: current },
      'previous-month': { count: 1248, amount: 13478400, period: previous },
    },
    'todays-emi-due': {
      total: { count: 58, amount: 551000 },
      manual: { count: 20, amount: 180000 },
      ecs: { count: 38, amount: 371000 },
    },
    'todays-registration': {
      android: { count: 124 },
      ios: { count: 21 },
      web: { count: 37 },
      'previous-month': { count: 4865, period: previous },
    },
    'upcoming-payments': {
      'days-1-15': { count: 518, amount: 4662000 },
      'days-16-30': { count: 474, amount: 4171200 },
    },
  }
}

const SESSION_KEY = 'petticash:demo-session'

const demoUser = (role: Role): User => ({
  id: `demo-${role}`,
  name: `Demo ${role[0].toUpperCase()}${role.slice(1)}`,
  role,
})

export function currentUser() {
  const role = ROLES.find((item) => item === localStorage.getItem(SESSION_KEY))
  return respond<User | null>(role ? demoUser(role) : null)
}

export async function login(email: string, password: string): Promise<User> {
  const role = ROLES.find((item) => demoEmail(item) === email.toLowerCase())
  await respond(null)
  if (!role || password !== DEMO_PASSWORD) throw new ApiError(401)
  localStorage.setItem(SESSION_KEY, role)
  return demoUser(role)
}

export async function logout() {
  localStorage.removeItem(SESSION_KEY)
}

export const dashboardSummary = () =>
  respond<DashboardSummary>({ generatedAt: new Date().toISOString(), cards: buildCards() })

export const collectionSummary = () =>
  respond<CollectionRow[]>(
    [0.78, 0.86, 0.91, 0.89, 0.93, 0.95].map((collected, index) => {
      const principalDue = 10400000 - index * 420000
      const interestDue = Math.round(principalDue * 0.18)
      const penalty = Math.round(principalDue * 0.021)
      return {
        month: monthKey(-index),
        principalDue,
        interestDue,
        penalty,
        principalCollected: Math.round(principalDue * collected),
        interestCollected: Math.round(interestDue * (collected - 0.02)),
        penaltyCollected: Math.round(penalty * (collected - 0.3)),
      }
    }),
  )

const NAMES = [
  'Aarav Sharma', 'Diya Patel', 'Kabir Singh', 'Ananya Gupta', 'Rohan Mehta', 'Isha Verma',
  'Vivaan Joshi', 'Meera Nair', 'Arjun Reddy', 'Saanvi Rao', 'Karan Malhotra', 'Priya Das',
]

const STATUSES: Record<CardId, string[]> = {
  'total-disbursement': ['Active', 'Closed', 'Closed', 'Overdue'],
  'total-repayments': ['Paid', 'Pending', 'Paid'],
  'total-registrations': ['Verified', 'Verified', 'Pending'],
  'todays-disbursement': ['Active'],
  'todays-repayment': ['Paid'],
  'todays-emi-due': ['Pending', 'Paid', 'Pending'],
  'todays-registration': ['Pending', 'Verified'],
  'upcoming-payments': ['Scheduled'],
}

const daysIn = ({ from, to }: DateRange) =>
  Math.round((fromDay(to).getTime() - fromDay(from).getTime()) / DAY) + 1

function buildRecords(cardId: CardId, metricId: string, picked?: DateRange): SummaryRecord[] {
  const card = findCard(cardId)!
  const index = card.metrics.findIndex((metric) => metric.id === metricId)
  const metric = buildCards()[cardId][metricId]
  if (index < 0 || !metric) return []

  const today = toDay(new Date())
  const { period } = card.metrics[index]
  const own = period ? periodRange(period, today) : { from: addDays(today, -700), to: today }
  // Upcoming and since-inception records can only be narrowed down.
  const fixed = !period || own.to > today
  const wanted = picked ?? own
  const from = fixed && wanted.from < own.from ? own.from : wanted.from
  const last = fixed ? own.to : today
  const to = wanted.to > last ? last : wanted.to
  if (from > to) return []

  const ownTotal = metric.count ?? Math.ceil((metric.amount ?? 0) / 15000)
  const average = metric.amount === undefined ? undefined : metric.amount / ownTotal
  const days = daysIn({ from, to })
  // Other dates get the same number of records per day as the metric's own period.
  const total = Math.round((ownTotal * days) / daysIn(own))
  const custom = from !== own.from || to !== own.to
  const isRegistration = card.columns.amount === undefined
  const platforms = ['Android', 'Android', 'iOS', 'Web']

  return Array.from({ length: total }, (_, i) => {
    // Each pair of rows moves up and down by the same amount, so rows still average out.
    const swing = (i % 2 ? -1 : 1) * (((i >> 1) % 5) * 0.08)
    return {
      id: `${isRegistration ? 'USR' : 'LN'}-${(index + 1) * 100000 + i + 1}`,
      customer: NAMES[(i * 7 + index) % NAMES.length],
      category:
        isRegistration && metricId === 'previous-month'
          ? platforms[i % platforms.length]
          : metricLabel(card.metrics[index], today, custom),
      amount: average === undefined ? undefined : Math.round(average * (1 + swing)),
      // Newest first
      date: fromDay(addDays(to, -Math.floor((i * days) / total))).toISOString(),
      status: STATUSES[cardId][i % STATUSES[cardId].length],
    }
  })
}

export function summaryRecords(query: SummaryQuery): Promise<Paginated<SummaryRecord>> {
  const metricIds = query.metricId ? [query.metricId] : findCard(query.cardId)!.headline
  const search = query.search.toLowerCase()
  const picked = query.from && query.to ? { from: query.from, to: query.to } : undefined
  const records = metricIds
    .flatMap((metricId) => buildRecords(query.cardId, metricId, picked))
    .filter((r) => !search || `${r.id} ${r.customer}`.toLowerCase().includes(search))
    .sort((a, b) => b.date.localeCompare(a.date))
  const start = (query.page - 1) * query.pageSize
  return respond({ items: records.slice(start, start + query.pageSize), total: records.length })
}
