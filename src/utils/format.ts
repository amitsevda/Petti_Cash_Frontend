const count = new Intl.NumberFormat('en-IN')
const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})
const day = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
const time = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit' })

export const formatCount = (value: number) => count.format(value)
export const formatAmount = (value: number) => rupees.format(value)
export const formatDate = (iso: string) => day.format(new Date(iso))
export const formatTime = (iso: string) => time.format(new Date(iso))

const CRORE = 1_00_00_000
const LAKH = 1_00_000

/** ₹12.40 Cr / ₹3.25 L, for the large figures */
export function formatAmountShort(value: number): string {
  if (value >= CRORE) return `₹${(value / CRORE).toFixed(2)} Cr`
  if (value >= LAKH) return `₹${(value / LAKH).toFixed(2)} L`
  return formatAmount(value)
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "2026-01" -> "Jan-26" */
export function formatMonth(month: string): string {
  const [year, number] = month.split('-')
  return `${MONTHS[Number(number) - 1]}-${year.slice(2)}`
}
