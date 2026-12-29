import { useState } from 'react'
import type { CollectionRow } from '../types'
import { formatAmount, formatAmountShort, formatMonth } from '../utils/format'
import { collectionEfficiency } from '../utils/metrics'

const SERIES = [
  {
    key: 'principalDue',
    label: 'Principal due',
    short: 'Due',
    color: 'bg-series-2',
    stroke: 'stroke-series-2',
  },
  {
    key: 'principalCollected',
    label: 'Principal collected',
    short: 'Collected',
    color: 'bg-series-1',
    stroke: 'stroke-series-1',
  },
] as const

/** Round axis values from 0 up to at least `max` */
function axisTicks(max: number): number[] {
  const rough = Math.max(max, 1) / 4
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].find((n) => n * magnitude >= rough)! * magnitude
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, index) => index * step)
}

/** Smallest gap between the two names at the line ends, in % of the chart height */
const LABEL_GAP = 8

const axisLabel = (value: number) =>
  value === 0 ? '₹0' : formatAmountShort(value).replace(/\.?0+(?= )/, '')

export default function CollectionChart({ rows }: { rows: CollectionRow[] }) {
  const [active, setActive] = useState<string>()
  const months = [...rows].sort((a, b) => a.month.localeCompare(b.month))
  const ticks = axisTicks(
    Math.max(...months.flatMap((row) => SERIES.map((series) => row[series.key]))),
  )
  const top = ticks[ticks.length - 1] || 1

  // Positions in % of the plot; each month's point sits in the middle of its column.
  const x = (index: number) => ((index + 0.5) / months.length) * 100
  const y = (value: number) => (value / top) * 100

  const last = months[months.length - 1]
  const ends = SERIES.map((series) => ({ ...series, bottom: y(last[series.key]) })).sort(
    (a, b) => a.bottom - b.bottom,
  )
  const overlap = Math.max(0, LABEL_GAP - (ends[1].bottom - ends[0].bottom)) / 2
  ends[0].bottom -= overlap
  ends[1].bottom += overlap

  return (
    <figure className="rounded-3xl border border-line bg-white p-5 shadow-card">
      <figcaption className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <span className="font-bold">Principal due and collected trend</span>
        <span className="flex gap-4 text-xs font-medium text-muted">
          {SERIES.map((series) => (
            <span key={series.key} className="flex items-center gap-1.5">
              <span className={`h-0.5 w-4 rounded-full ${series.color}`} aria-hidden />
              {series.label}
            </span>
          ))}
        </span>
      </figcaption>

      <div className="relative mt-8 ml-14 h-56 md:mr-14">
        {ticks.map((tick) => (
          <div
            key={tick}
            className="absolute inset-x-0 border-t border-line"
            style={{ bottom: `${(tick / top) * 100}%` }}
            aria-hidden
          >
            <span className="absolute right-full mr-2 -translate-y-1/2 text-xs whitespace-nowrap text-muted tabular-nums">
              {axisLabel(tick)}
            </span>
          </div>
        ))}

        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full origin-left animate-grow-x overflow-visible"
          aria-hidden
        >
          {SERIES.map((series) => (
            <polyline
              key={series.key}
              points={months
                .map((row, index) => `${x(index)},${100 - y(row[series.key])}`)
                .join(' ')}
              className={`fill-none ${series.stroke}`}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>

        {ends.map((end) => (
          <span
            key={end.key}
            className="absolute ml-3 hidden translate-y-1/2 text-xs font-semibold text-muted md:block"
            style={{ left: `${x(months.length - 1)}%`, bottom: `${end.bottom}%` }}
            aria-hidden
          >
            {end.short}
          </span>
        ))}

        <ul className="relative flex h-full">
          {months.map((row, index) => {
            const efficiency = collectionEfficiency(row.principalCollected, row.principalDue)
            const share = efficiency === null ? '—' : `${efficiency.toFixed(1)}%`
            const open = active === row.month
            // Beside the guide line, on the side with more room. Small screens pin it to the chart edge.
            const side =
              index < months.length / 2
                ? 'right-0 md:right-auto md:left-1/2 md:ml-3'
                : 'left-0 md:right-1/2 md:left-auto md:mr-3'
            return (
              <li key={row.month} className="flex-1 md:relative">
                <div
                  role="img"
                  tabIndex={0}
                  aria-label={`${formatMonth(row.month)}: ${formatAmount(row.principalDue)} due, ${formatAmount(row.principalCollected)} collected, ${share} efficiency`}
                  onPointerEnter={() => setActive(row.month)}
                  onPointerLeave={() => setActive(undefined)}
                  onFocus={() => setActive(row.month)}
                  onBlur={() => setActive(undefined)}
                  className="relative h-full rounded-xl"
                >
                  {open && (
                    <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-slate-300" />
                  )}
                  {SERIES.map((series) => (
                    <span
                      key={series.key}
                      className={`absolute left-1/2 size-2.5 -translate-x-1/2 translate-y-1/2 animate-fade rounded-full ring-2 ring-white transition-[scale] ${series.color} ${open ? 'scale-130' : ''}`}
                      style={{
                        bottom: `${y(row[series.key])}%`,
                        animationDelay: `${index * 100 + 200}ms`,
                      }}
                    />
                  ))}
                </div>
                {open && (
                  <div
                    className={`pointer-events-none absolute bottom-2 z-10 w-max animate-fade rounded-2xl border border-line bg-white p-3 text-xs shadow-lift ${side}`}
                    aria-hidden
                  >
                    <p className="mb-1.5 font-semibold text-muted">{formatMonth(row.month)}</p>
                    {SERIES.map((series) => (
                      <p key={series.key} className="flex items-center gap-2 py-0.5">
                        <span className={`h-0.5 w-3 rounded-full ${series.color}`} />
                        <span className="font-bold tabular-nums">
                          {formatAmount(row[series.key])}
                        </span>
                        <span className="text-muted">{series.label}</span>
                      </p>
                    ))}
                    <p className="mt-1.5 border-t border-line pt-1.5">
                      <span className="font-bold">{share}</span>{' '}
                      <span className="text-muted">Collection efficiency</span>
                    </p>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
      <div className="mt-2 ml-14 flex md:mr-14 text-center text-[10px] font-medium text-muted sm:text-xs" aria-hidden>
        {months.map((row) => (
          <span key={row.month} className="flex-1 whitespace-nowrap">
            {formatMonth(row.month)}
          </span>
        ))}
      </div>
    </figure>
  )
}
