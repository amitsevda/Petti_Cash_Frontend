/** Calendar days are "YYYY-MM-DD" strings in local time, so they compare and sort as text. */
export interface DateRange {
  from: string
  to: string
}

/** The days a figure covers, relative to the day it was calculated */
export type Period = 'today' | 'current-month' | 'previous-month' | 'days-1-15' | 'days-16-30'

const pad = (value: number) => String(value).padStart(2, '0')

export const toDay = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export function fromDay(day: string): Date {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(year, month - 1, date)
}

export function addDays(day: string, days: number): string {
  const date = fromDay(day)
  date.setDate(date.getDate() + days)
  return toDay(date)
}

/** First day of the month that is `months` away from the month of `day` */
export function monthStart(day: string, months = 0): string {
  const date = fromDay(day)
  return toDay(new Date(date.getFullYear(), date.getMonth() + months, 1))
}

export const monthEnd = (day: string) => addDays(monthStart(day, 1), -1)

export function periodRange(period: Period, asOf: string): DateRange {
  switch (period) {
    case 'today':
      return { from: asOf, to: asOf }
    case 'current-month':
      return { from: monthStart(asOf), to: asOf }
    case 'previous-month':
      return { from: monthStart(asOf, -1), to: addDays(monthStart(asOf), -1) }
    case 'days-1-15':
      return { from: addDays(asOf, 1), to: addDays(asOf, 15) }
    case 'days-16-30':
      return { from: addDays(asOf, 16), to: addDays(asOf, 30) }
  }
}

/** Reads a range from the URL. Anything that is not two real dates in order is ignored. */
export function parseRange(from: string | null, to: string | null): DateRange | undefined {
  const valid = (day: string | null): day is string =>
    !!day && /^\d{4}-\d{2}-\d{2}$/.test(day) && toDay(fromDay(day)) === day
  return valid(from) && valid(to) && from <= to ? { from, to } : undefined
}

const day = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const month = new Intl.DateTimeFormat('en-IN', { month: 'long' })

/** "1 – 30 Nov 2026", or "29 Dec 2026" for a single day */
export const formatRange = ({ from, to }: DateRange) =>
  from === to ? day.format(fromDay(from)) : day.formatRange(fromDay(from), fromDay(to))

export const formatDay = (value: string) => day.format(fromDay(value))

/** "November" */
export const monthName = (value: string) => month.format(fromDay(value))
