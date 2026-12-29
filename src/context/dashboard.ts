import { createContext, useContext } from 'react'
import type { QueryResult } from '../hooks/useQuery'
import type { CollectionRow, DashboardSummary } from '../types'
import { toDay } from '../utils/dates'

export interface DashboardContextValue {
  summary: QueryResult<DashboardSummary>
  collections: QueryResult<CollectionRow[]>
  refreshAll: () => void
}

export const DashboardContext = createContext<DashboardContextValue | null>(null)

export function useDashboard() {
  const value = useContext(DashboardContext)
  if (!value) throw new Error('useDashboard must be used inside DashboardProvider')
  return value
}

/** The day the figures were calculated, so labels stay right when a page is left open overnight. */
export function useAsOf(): string {
  const { summary } = useDashboard()
  return toDay(summary.data ? new Date(summary.data.generatedAt) : new Date())
}
