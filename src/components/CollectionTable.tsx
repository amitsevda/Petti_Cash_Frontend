import { useDashboard } from '../context/dashboard'
import type { CollectionRow } from '../types'
import { formatAmount, formatMonth } from '../utils/format'
import { collectionEfficiency } from '../utils/metrics'
import CollectionChart from './CollectionChart'
import ErrorMessage from './ErrorMessage'
import SkeletonRows from './SkeletonRows'

const AMOUNT_COLUMNS: { key: Exclude<keyof CollectionRow, 'month'>; label: string }[] = [
  { key: 'principalDue', label: 'Principal Due' },
  { key: 'interestDue', label: 'Interest Due' },
  { key: 'penalty', label: 'Penalty' },
  { key: 'principalCollected', label: 'Principal Collected' },
  { key: 'interestCollected', label: 'Interest Collected' },
  { key: 'penaltyCollected', label: 'Penalty Collected' },
]

function Efficiency({ row }: { row: CollectionRow }) {
  const value = collectionEfficiency(row.principalCollected, row.principalDue)
  if (value === null) return '—'
  return (
    <div className="flex items-center gap-3">
      <span className="w-14 font-bold tabular-nums">{value.toFixed(1)}%</span>
      <span className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100" aria-hidden>
        <span
          className="block h-full origin-left animate-grow-x rounded-full bg-series-1 transition-[width] duration-700"
          style={{ width: `${Math.min(value, 100)}%` }}
        />
      </span>
    </div>
  )
}

export default function CollectionTable() {
  const { collections } = useDashboard()
  const { data, error, loading, refresh } = collections

  return (
    <section aria-labelledby="collection-title">
      <h2 id="collection-title" className="text-lg font-bold">
        Collection Summary
      </h2>
      <p className="mb-4 text-sm text-muted">
        Collection efficiency = principal collected ÷ principal due × 100
      </p>
      {error && <ErrorMessage message={error} onRetry={refresh} />}
      {!(error && !data) && (
        <div className="overflow-x-auto rounded-3xl border border-line bg-white shadow-card">
          <table className="w-full text-sm whitespace-nowrap">
            <thead className="border-b border-line bg-canvas/60 text-xs text-muted">
              <tr>
                <th scope="col" className="px-5 py-4 text-left font-semibold">
                  Collection Efficiency
                </th>
                <th scope="col" className="px-5 py-4 text-left font-semibold">
                  Month
                </th>
                {AMOUNT_COLUMNS.map((column) => (
                  <th key={column.key} scope="col" className="px-5 py-4 text-right font-semibold">
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data?.map((row) => (
                <tr key={row.month} className="transition-colors hover:bg-canvas">
                  <td className="px-5 py-3.5">
                    <Efficiency row={row} />
                  </td>
                  <th scope="row" className="px-5 py-3.5 text-left font-semibold">
                    {formatMonth(row.month)}
                  </th>
                  {AMOUNT_COLUMNS.map((column) => (
                    <td key={column.key} className="px-5 py-3.5 text-right tabular-nums">
                      {formatAmount(row[column.key])}
                    </td>
                  ))}
                </tr>
              ))}
              {!data && loading && <SkeletonRows rows={6} columns={8} />}
              {!data?.length && !(loading && !data) && (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-muted">
                    No collection data yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      {!!data?.length && (
        <div className="mt-5">
          <CollectionChart rows={data} />
        </div>
      )}
    </section>
  )
}
