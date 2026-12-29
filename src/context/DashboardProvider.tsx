import type { ReactNode } from 'react'
import { fetchCollectionSummary, fetchDashboardSummary } from '../api/dashboard'
import { useQuery } from '../hooks/useQuery'
import { useAuth } from './auth'
import { DashboardContext } from './dashboard'

export default function DashboardProvider({ children }: { children: ReactNode }) {
  const { user, can } = useAuth()
  const scope = `${user.id}:${user.role}`
  const summary = useQuery(can('dashboard:view') ? scope : null, fetchDashboardSummary)
  const collections = useQuery(can('collection:view') ? scope : null, fetchCollectionSummary)

  const refreshAll = () => {
    summary.refresh()
    collections.refresh()
  }

  return (
    <DashboardContext value={{ summary, collections, refreshAll }}>{children}</DashboardContext>
  )
}
