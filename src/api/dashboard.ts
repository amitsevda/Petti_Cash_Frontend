import type {
  CollectionRow,
  DashboardSummary,
  Paginated,
  SummaryQuery,
  SummaryRecord,
} from '../types'
import { apiGet, USE_MOCK } from './client'

// Loaded on demand so the dummy data is not downloaded once the real API is on.
const mock = () => import('./mock')

export async function fetchDashboardSummary(signal?: AbortSignal): Promise<DashboardSummary> {
  if (USE_MOCK) return (await mock()).dashboardSummary()
  return apiGet('/dashboard/summary', { signal })
}

export async function fetchCollectionSummary(signal?: AbortSignal): Promise<CollectionRow[]> {
  if (USE_MOCK) return (await mock()).collectionSummary()
  return apiGet('/dashboard/collections', { signal })
}

export async function fetchSummaryRecords(
  { cardId, metricId, page, pageSize, search, from, to }: SummaryQuery,
  signal?: AbortSignal,
): Promise<Paginated<SummaryRecord>> {
  if (USE_MOCK) {
    return (await mock()).summaryRecords({ cardId, metricId, page, pageSize, search, from, to })
  }
  return apiGet(`/dashboard/summary/${cardId}`, {
    params: { metric: metricId, page, pageSize, search, from, to },
    signal,
  })
}
