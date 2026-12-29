import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { fetchSummaryRecords } from '../api/dashboard'
import type { CardConfig } from '../config/cards'
import { useAuth } from '../context/auth'
import { useAsOf } from '../context/dashboard'
import { useDebounce } from '../hooks/useDebounce'
import { useQuery } from '../hooks/useQuery'
import type { DateRange } from '../utils/dates'
import { formatAmount, formatCount, formatDate } from '../utils/format'
import { getPageDates } from '../utils/metrics'
import DateRangePicker from './DateRangePicker'
import ErrorMessage from './ErrorMessage'
import ExportButton from './ExportButton'
import SkeletonRows from './SkeletonRows'

const PAGE_SIZE = 10

const STATUS_STYLES: Record<string, string> = {
  Paid: 'bg-emerald-50 text-emerald-800',
  Verified: 'bg-emerald-50 text-emerald-800',
  Active: 'bg-cyan-50 text-cyan-800',
  Scheduled: 'bg-cyan-50 text-cyan-800',
  Pending: 'bg-amber-50 text-amber-800',
  Overdue: 'bg-red-50 text-red-800',
}

interface Props {
  card: CardConfig
  metricId?: string
}

export default function RecordsTable({ card, metricId }: Props) {
  const { user } = useAuth()
  const asOf = useAsOf()
  // Page, search and dates live in the URL, so reload, back and shared links keep them.
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1)
  const [input, setInput] = useState(params.get('q') ?? '')
  const search = useDebounce(input.trim())

  const { range, defaultRange, custom } = getPageDates(card, metricId, params, asOf)
  // Upcoming figures can only be narrowed down; the rest can show any day up to today.
  const upcoming = defaultRange && defaultRange.to > asOf ? defaultRange : undefined

  const query = { cardId: card.id, metricId, page, pageSize: PAGE_SIZE, search, ...range }
  const { data, error, loading, refresh } = useQuery(
    JSON.stringify([user.id, user.role, query]),
    (signal) => fetchSummaryRecords(query, signal),
    { keepPrevious: true },
  )

  const { columns } = card
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE))
  const updateParams = (
    nextPage: number,
    text: string,
    dates: DateRange | undefined,
    replace: boolean,
  ) => {
    const next = new URLSearchParams()
    if (text.trim()) next.set('q', text.trim())
    if (dates) {
      next.set('from', dates.from)
      next.set('to', dates.to)
    }
    if (nextPage > 1) next.set('page', String(nextPage))
    setParams(next, { replace })
  }
  const setPage = (next: number) => updateParams(next, input, range, false)

  const cell = 'px-5 py-3.5'
  const pageButton =
    'grid size-9 place-items-center rounded-xl border border-line transition enabled:hover:border-brand-cyan enabled:active:scale-90 disabled:opacity-40'

  return (
    <section className="animate-rise rounded-3xl border border-line bg-white shadow-card" aria-busy={loading}>
      <div className="flex flex-wrap items-center gap-3 p-5">
        <label className="flex min-w-48 basis-full items-center sm:max-w-sm sm:flex-1 gap-2.5 rounded-xl border border-line px-3.5 py-2.5 transition focus-within:border-brand-cyan focus-within:ring-4 focus-within:ring-brand-cyan/15">
          <Search className="size-4 text-muted" aria-hidden />
          <span className="sr-only">Search records</span>
          <input
            type="search"
            value={input}
            onChange={(event) => {
              setInput(event.target.value)
              updateParams(1, event.target.value, range, true)
            }}
            placeholder={`Search by name or ${columns.id}`}
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
          />
        </label>
        <DateRangePicker
          value={range}
          clearable={custom}
          onChange={(dates) => updateParams(1, input, dates ?? defaultRange, false)}
          asOf={asOf}
          min={upcoming?.from}
          max={upcoming?.to ?? asOf}
        />
        <div className="sm:ml-auto">
          <ExportButton
            card={card}
            metricId={metricId}
            search={search}
            range={range}
            disabled={!data?.total}
          />
        </div>
      </div>

      {error ? (
        <div className="px-5 pb-5">
          <ErrorMessage message={error} onRetry={refresh} />
        </div>
      ) : (
        <div className="min-h-[34rem] overflow-x-auto">
          <table className="w-full text-sm whitespace-nowrap">
            <thead className="border-y border-line bg-canvas/60 text-left text-xs text-muted">
              <tr>
                <th scope="col" className={`${cell} font-semibold`}>{columns.id}</th>
                <th scope="col" className={`${cell} font-semibold`}>Customer</th>
                <th scope="col" className={`${cell} font-semibold`}>{columns.category}</th>
                {columns.amount && (
                  <th scope="col" className={`${cell} text-right font-semibold`}>
                    {columns.amount}
                  </th>
                )}
                <th scope="col" className={`${cell} font-semibold`}>{columns.date}</th>
                <th scope="col" className={`${cell} font-semibold`}>Status</th>
              </tr>
            </thead>
            <tbody
              className={`divide-y divide-line transition-opacity ${loading && data ? 'opacity-50' : ''}`}
            >
              {data?.items.map((record, index) => (
                <tr
                  key={`${record.id}-${record.category}`}
                  className="animate-rise transition-colors hover:bg-canvas"
                  style={{ animationDelay: `${index * 25}ms` }}
                >
                  <td className={`${cell} font-semibold`}>{record.id}</td>
                  <td className={cell}>{record.customer}</td>
                  <td className={cell}>{record.category}</td>
                  {columns.amount && (
                    <td className={`${cell} text-right font-semibold tabular-nums`}>
                      {record.amount === undefined ? '—' : formatAmount(record.amount)}
                    </td>
                  )}
                  <td className={cell}>{formatDate(record.date)}</td>
                  <td className={cell}>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[record.status] ?? 'bg-slate-100 text-slate-700'}`}
                    >
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
              {!data && loading && (
                <SkeletonRows rows={PAGE_SIZE} columns={columns.amount ? 6 : 5} />
              )}
              {data?.items.length === 0 && (
                <tr>
                  <td
                    colSpan={columns.amount ? 6 : 5}
                    className="px-5 py-16 text-center text-muted"
                  >
                    {data.total ? 'There is nothing on this page.' : range
                        ? 'No records found for these dates.'
                        : 'No records found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between gap-4 border-t border-line px-5 py-4 text-sm text-muted">
        <span>{data ? `${formatCount(data.total)} records` : ' '}</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Previous page"
            className={pageButton}
            disabled={page === 1}
            onClick={() => setPage(Math.min(page - 1, pages))}
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="tabular-nums">
            Page {formatCount(page)}
            {data && ` of ${formatCount(pages)}`}
          </span>
          <button
            type="button"
            aria-label="Next page"
            className={pageButton}
            disabled={!data || page >= pages}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </section>
  )
}
