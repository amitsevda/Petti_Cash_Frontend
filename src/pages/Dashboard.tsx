import { RefreshCw } from 'lucide-react'
import AnimatedNumber from '../components/AnimatedNumber'
import CollectionTable from '../components/CollectionTable'
import ErrorMessage from '../components/ErrorMessage'
import SummaryCard from '../components/SummaryCard'
import { CARD_GROUPS } from '../config/cards'
import { useAuth } from '../context/auth'
import { useDashboard } from '../context/dashboard'
import { formatMonth, formatTime } from '../utils/format'
import { collectionEfficiency } from '../utils/metrics'

const today = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  return hour < 17 ? 'Good afternoon' : 'Good evening'
}

/** Column spans on a 6-column grid, so the last row never has a hole in it. */
function cardSpan(index: number, count: number) {
  const wide = count % 3 === 2 ? 2 : count % 3 === 1 && count > 1 ? 4 : 0
  return index < wide ? 'xl:col-span-3' : 'xl:col-span-2'
}

function Banner() {
  const { user } = useAuth()
  const { summary, collections, refreshAll } = useDashboard()
  const refreshing = summary.loading || collections.loading
  const latest = collections.data?.reduce<(typeof collections.data)[number] | undefined>(
    (newest, row) => (!newest || row.month > newest.month ? row : newest),
    undefined,
  )
  const efficiency = latest && collectionEfficiency(latest.principalCollected, latest.principalDue)

  return (
    <section className="relative isolate flex animate-rise flex-wrap items-center justify-between gap-x-10 gap-y-6 overflow-hidden rounded-3xl bg-linear-to-r from-[#2b0b70] via-[#4a14a8] to-[#0a6f8a] p-6 text-white shadow-lift sm:p-8">
      <span
        className="absolute -top-28 right-0 -z-10 size-80 animate-drift rounded-full bg-brand-cyan/30 blur-3xl"
        aria-hidden
      />
      <div>
        <p className="text-sm font-medium text-white/80">{today.format(new Date())}</p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {greeting()}, {user.name}
        </h2>
        <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
          <button
            type="button"
            onClick={refreshAll}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 font-semibold text-brand-indigo transition hover:shadow-lg focus-visible:outline-white active:scale-95 disabled:opacity-80"
          >
            <RefreshCw className={`size-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden />
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
          {summary.data && (
            <span className="text-white/80">
              Updated at {formatTime(summary.data.generatedAt)}
            </span>
          )}
        </div>
      </div>

      {latest && typeof efficiency === 'number' && (
        <div className="w-full animate-fade sm:w-72">
          <p className="text-sm font-medium text-white/80">
            Collection efficiency, {formatMonth(latest.month)}
          </p>
          <p className="mt-1 text-5xl font-extrabold tracking-tight">
            <AnimatedNumber value={efficiency} format={(value) => `${value.toFixed(1)}%`} />
          </p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20" aria-hidden>
            <div
              className="h-full origin-left animate-grow-x rounded-full bg-white transition-[width] duration-700"
              style={{ width: `${Math.min(efficiency, 100)}%` }}
            />
          </div>
        </div>
      )}
    </section>
  )
}

export default function Dashboard() {
  const { can } = useAuth()
  const { summary } = useDashboard()

  const groups = CARD_GROUPS.map((group) => ({
    ...group,
    cards: group.cards.filter((card) => can(card.permission)),
  })).filter((group) => group.cards.length > 0)

  return (
    <div className="space-y-8">
      <Banner />

      {summary.error && <ErrorMessage message={summary.error} onRetry={summary.refresh} />}

      {groups.map((group, groupIndex) => {
        const offset = groupIndex === 0 ? 0 : groups[groupIndex - 1].cards.length
        return (
          <section key={group.title}>
            <h2 className="mb-4 text-lg font-bold">{group.title}</h2>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-6">
              {group.cards.map((card, index) => (
                <SummaryCard
                  key={card.id}
                  card={card}
                  index={offset + index}
                  className={cardSpan(index, group.cards.length)}
                />
              ))}
            </div>
          </section>
        )
      })}

      {can('collection:view') && <CollectionTable />}
    </div>
  )
}
