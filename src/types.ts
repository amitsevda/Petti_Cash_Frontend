import type { CardId } from './config/cards'
import type { Role } from './config/access'

export interface User {
  id: string
  name: string
  role: Role
}

/** One figure on a card. Send only the parts that apply. */
export interface Metric {
  count?: number
  amount?: number
  /** Month the figure belongs to, e.g. "Nov-26" */
  period?: string
}

export interface DashboardSummary {
  /** ISO timestamp of when the backend calculated the figures */
  generatedAt: string
  /** card id -> metric id -> figure (ids are defined in config/cards.ts) */
  cards: Partial<Record<CardId, Record<string, Metric>>>
}

export interface CollectionRow {
  /** "YYYY-MM" */
  month: string
  principalDue: number
  interestDue: number
  penalty: number
  principalCollected: number
  interestCollected: number
  penaltyCollected: number
}

export interface SummaryRecord {
  id: string
  customer: string
  category: string
  amount?: number
  /** ISO date */
  date: string
  status: string
}

export interface SummaryQuery {
  cardId: CardId
  /** Omitted = every metric in the card's headline */
  metricId?: string
  page: number
  pageSize: number
  search: string
  /**
   * First and last day to include, "YYYY-MM-DD". They replace the metric's own period, so
   * "today" with November dates means November. Omitted = since inception.
   */
  from?: string
  to?: string
}

export interface Paginated<T> {
  items: T[]
  total: number
}
