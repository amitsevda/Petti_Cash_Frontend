import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  addDays,
  formatDay,
  formatRange,
  fromDay,
  monthEnd,
  monthName,
  monthStart,
  periodRange,
  toDay,
  type DateRange,
} from '../utils/dates'

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const YEARS_BACK = 10

interface Props {
  value?: DateRange
  /** Shows a button that goes back to the page's own dates */
  clearable: boolean
  onChange: (range?: DateRange) => void
  /** Today, as far as the figures are concerned */
  asOf: string
  /** Earliest day that can be picked. Without it, quick ranges and a year list are shown. */
  min?: string
  max: string
}

export default function DateRangePicker({ value, clearable, onChange, asOf, min, max }: Props) {
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState(monthStart(max))
  /** First day clicked, while waiting for the second */
  const [start, setStart] = useState<string>()
  const [hovered, setHovered] = useState<string>()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  const toggle = () => {
    setStart(undefined)
    setHovered(undefined)
    setMonth(monthStart(value && value.to <= max ? value.to : max))
    setOpen(!open)
  }
  const close = () => {
    setOpen(false)
    trigger.current?.focus()
  }
  const apply = (range?: DateRange) => {
    onChange(range)
    close()
  }
  const pick = (day: string) => {
    if (!start) {
      setStart(day)
      setHovered(day)
    } else {
      apply(start <= day ? { from: start, to: day } : { from: day, to: start })
    }
  }

  const end = hovered ?? start
  const shown =
    start && end ? (start <= end ? { from: start, to: end } : { from: end, to: start }) : value

  const presets = [
    { label: 'Today', range: periodRange('today', asOf) },
    { label: 'Last 7 days', range: { from: addDays(asOf, -6), to: asOf } },
    { label: monthName(asOf), range: periodRange('current-month', asOf) },
    { label: monthName(monthStart(asOf, -1)), range: periodRange('previous-month', asOf) },
  ]

  const blanks = (fromDay(month).getDay() + 6) % 7
  const days = Array.from({ length: fromDay(monthEnd(month)).getDate() }, (_, i) =>
    addDays(month, i),
  )
  const year = fromDay(month).getFullYear()
  const lastYear = fromDay(max).getFullYear()
  const firstMonth = min ? monthStart(min) : `${lastYear - YEARS_BACK}-01-01`
  const lastMonth = monthStart(max)
  const goTo = (next: string) =>
    setMonth(next < firstMonth ? firstMonth : next > lastMonth ? lastMonth : next)

  const arrow =
    'grid size-8 place-items-center rounded-lg border border-line transition enabled:hover:border-brand-cyan disabled:opacity-30'
  const select = 'rounded-lg border border-line bg-white px-1.5 py-1 text-sm font-semibold'

  return (
    <div
      ref={root}
      className="relative"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) close()
      }}
    >
      <div
        className={`flex items-center rounded-xl border text-sm font-semibold transition hover:border-brand-cyan ${clearable ? 'border-brand-cyan bg-brand-cyan/5' : 'border-line'}`}
      >
        <button
          ref={trigger}
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-haspopup="dialog"
          className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 whitespace-nowrap"
        >
          <CalendarDays className="size-4 text-muted" aria-hidden />
          {value ? formatRange(value) : 'All dates'}
        </button>
        {clearable && (
          <button
            type="button"
            aria-label="Clear dates"
            onClick={() => apply(undefined)}
            className="mr-1.5 rounded-lg p-1.5 text-muted transition hover:bg-canvas hover:text-ink"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {open && (
        <div
          role="dialog"
          aria-label="Choose dates"
          className="absolute top-full left-0 z-10 mt-2 w-72 max-w-[calc(100vw-4.5rem)] animate-fade rounded-2xl border border-line bg-white p-4 shadow-lift sm:right-0 sm:left-auto"
        >
          {!min && (
            <div className="mb-4 flex flex-wrap gap-2">
              {presets.map(({ label, range }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => apply(range)}
                  className="rounded-full bg-canvas px-3 py-1.5 text-xs font-semibold transition hover:bg-brand-cyan/15"
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              className={arrow}
              disabled={month <= firstMonth}
              onClick={() => goTo(monthStart(month, -1))}
            >
              <ChevronLeft className="size-4" />
            </button>
            {min ? (
              <span className="text-sm font-bold">
                {monthName(month)} {year}
              </span>
            ) : (
              <span className="flex gap-1.5">
                <select
                  aria-label="Month"
                  className={select}
                  value={month.slice(5, 7)}
                  onChange={(event) => goTo(`${year}-${event.target.value}-01`)}
                >
                  {Array.from({ length: 12 }, (_, i) => toDay(new Date(year, i, 1))).map((item) => (
                    <option key={item} value={item.slice(5, 7)} disabled={item > lastMonth}>
                      {monthName(item)}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Year"
                  className={select}
                  value={year}
                  onChange={(event) => goTo(`${event.target.value}-${month.slice(5)}`)}
                >
                  {Array.from({ length: YEARS_BACK + 1 }, (_, i) => lastYear - i).map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </span>
            )}
            <button
              type="button"
              aria-label="Next month"
              className={arrow}
              disabled={month >= lastMonth}
              onClick={() => goTo(monthStart(month, 1))}
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center text-sm">
            {WEEKDAYS.map((name) => (
              <span key={name} className="pb-1 text-xs font-semibold text-muted" aria-hidden>
                {name}
              </span>
            ))}
            {days.map((day, index) => {
              const edge = day === shown?.from || day === shown?.to
              const inside = !!shown && day >= shown.from && day <= shown.to
              return (
                <button
                  key={day}
                  type="button"
                  aria-label={formatDay(day)}
                  aria-pressed={inside}
                  aria-current={day === asOf ? 'date' : undefined}
                  disabled={day > max || (!!min && day < min)}
                  onClick={() => pick(day)}
                  onPointerEnter={() => start && setHovered(day)}
                  onFocus={() => start && setHovered(day)}
                  style={index === 0 ? { gridColumnStart: blanks + 1 } : undefined}
                  className={`h-9 tabular-nums transition-colors disabled:text-slate-300 ${
                    edge
                      ? 'rounded-lg bg-brand-indigo font-bold text-white'
                      : inside
                        ? 'bg-brand-cyan/15'
                        : 'rounded-lg enabled:hover:bg-canvas'
                  } ${day === asOf && !edge ? 'font-extrabold text-brand-indigo' : ''}`}
                >
                  {Number(day.slice(8))}
                </button>
              )
            })}
          </div>

          <p className="mt-3 text-xs text-muted" aria-live="polite">
            {start
              ? `From ${formatDay(start)}. Now pick the end date.`
              : 'Pick a start date, then an end date.'}
          </p>
        </div>
      )}
    </div>
  )
}
