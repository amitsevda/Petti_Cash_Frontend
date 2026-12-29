import { Download } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { fetchSummaryRecords } from '../api/dashboard'
import type { CardConfig } from '../config/cards'
import type { SummaryRecord } from '../types'
import { downloadCsv } from '../utils/csv'
import type { DateRange } from '../utils/dates'
import { formatDate } from '../utils/format'

const BATCH = 5000

interface Props {
  card: CardConfig
  metricId?: string
  search: string
  range?: DateRange
  disabled: boolean
}

/** Downloads every record that matches the search and dates, not only the page on screen. */
export default function ExportButton({ card, metricId, search, range, disabled }: Props) {
  const [progress, setProgress] = useState<number>()
  const [failed, setFailed] = useState(false)
  const controller = useRef<AbortController>(undefined)
  useEffect(() => () => controller.current?.abort(), [])

  const run = async () => {
    const { signal } = (controller.current = new AbortController())
    setFailed(false)
    setProgress(0)
    try {
      const records: SummaryRecord[] = []
      for (let page = 1; ; page++) {
        const result = await fetchSummaryRecords(
          { cardId: card.id, metricId, page, pageSize: BATCH, search, ...range },
          signal,
        )
        if (signal.aborted) return
        records.push(...result.items)
        if (records.length >= result.total) break
        // Never hand over a file that is silently missing rows.
        if (!result.items.length) throw new Error('Export is incomplete')
        setProgress(Math.floor((records.length / result.total) * 100))
      }

      const { columns } = card
      const amount = (value: string | number | undefined) => (columns.amount ? [value] : [])
      downloadCsv(`${[card.id, metricId, range?.from, range?.to].filter(Boolean).join('-')}.csv`, [
        [columns.id, 'Customer', columns.category, ...amount(columns.amount), columns.date, 'Status'],
        ...records.map((record) => [
          record.id,
          record.customer,
          record.category,
          ...amount(record.amount),
          formatDate(record.date),
          record.status,
        ]),
      ])
    } catch {
      if (!signal.aborted) setFailed(true)
    } finally {
      if (!signal.aborted) setProgress(undefined)
    }
  }

  return (
    <div className="flex items-center gap-3">
      {failed && (
        <span role="alert" className="text-sm font-medium text-red-700">
          Export failed. Please try again.
        </span>
      )}
      <button
        type="button"
        onClick={run}
        disabled={disabled || progress !== undefined}
        className="flex items-center gap-2 rounded-xl border border-line px-3.5 py-2.5 text-sm font-semibold transition hover:border-brand-cyan active:scale-95 disabled:opacity-60"
      >
        <Download
          className={`size-4 ${progress !== undefined ? 'animate-bounce' : ''}`}
          aria-hidden
        />
        {progress === undefined ? 'Export CSV' : `Exporting ${progress}%`}
      </button>
    </div>
  )
}
