import {
  Banknote,
  CalendarClock,
  CalendarRange,
  HandCoins,
  ReceiptText,
  UserPlus,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import type { Period } from '../utils/dates'
import type { Permission } from './access'

export type CardId =
  | 'total-disbursement'
  | 'total-repayments'
  | 'total-registrations'
  | 'todays-disbursement'
  | 'todays-repayment'
  | 'todays-emi-due'
  | 'todays-registration'
  | 'upcoming-payments'

export interface MetricConfig {
  id: string
  label: string
  /** Name on the metric's own page, if different. "{month}" becomes e.g. "November". */
  pageLabel?: string
  /** Days the figure covers. Omitted = since inception. */
  period?: Period
}

export interface CardConfig {
  id: CardId
  title: string
  icon: LucideIcon
  permission: Permission
  metrics: MetricConfig[]
  /** Metric ids added together for the big figure on the card */
  headline: string[]
  headlineLabel: string
  /** Metric ids that make up the total, for the share bar. Defaults to the headline. */
  breakdown?: string[]
  /** Metric ids the bar compares side by side when they are not parts of the headline */
  comparison?: string[]
  /** Column names on the summary page */
  columns: { id: string; category: string; amount?: string; date: string }
}

export interface CardGroup {
  title: string
  cards: CardConfig[]
}

export const CARD_GROUPS: CardGroup[] = [
  {
    title: 'Since inception',
    cards: [
      {
        id: 'total-disbursement',
        title: 'Total Disbursements',
        icon: Banknote,
        permission: 'disbursement:view',
        metrics: [
          { id: 'new-loans', label: 'New Loans' },
          { id: 'repeat-loans', label: 'Repeat Loans' },
        ],
        headline: ['new-loans', 'repeat-loans'],
        headlineLabel: 'All loans',
        columns: { id: 'Loan ID', category: 'Loan Type', amount: 'Amount', date: 'Disbursed On' },
      },
      {
        id: 'total-repayments',
        title: 'Total Repayments',
        icon: Wallet,
        permission: 'repayment:view',
        metrics: [
          { id: 'principal', label: 'Principal Amount' },
          { id: 'interest', label: 'Interest Amount' },
        ],
        headline: ['principal', 'interest'],
        headlineLabel: 'Principal + interest',
        columns: { id: 'Loan ID', category: 'Component', amount: 'Amount', date: 'Date' },
      },
      {
        id: 'total-registrations',
        title: 'Total Registrations',
        icon: Users,
        permission: 'registration:view',
        metrics: [
          { id: 'android', label: 'Android Users' },
          { id: 'ios', label: 'iOS Users' },
          { id: 'web', label: 'Web Users' },
        ],
        headline: ['android', 'ios', 'web'],
        headlineLabel: 'All users',
        columns: { id: 'User ID', category: 'Platform', date: 'Registered On' },
      },
    ],
  },
  {
    title: 'Today and upcoming',
    cards: [
      {
        id: 'todays-disbursement',
        title: "Today's Disbursements",
        icon: HandCoins,
        permission: 'disbursement:view',
        metrics: [
          { id: 'new-loans', label: 'New Loans', period: 'today' },
          { id: 'repeat-loans', label: 'Repeat Loans', period: 'today' },
          {
            id: 'previous-new-loans',
            label: 'Previous Month New Loans',
            pageLabel: '{month} New Loans',
            period: 'previous-month',
          },
          {
            id: 'previous-repeat-loans',
            label: 'Previous Month Repeat Loans',
            pageLabel: '{month} Repeat Loans',
            period: 'previous-month',
          },
        ],
        headline: ['new-loans', 'repeat-loans'],
        headlineLabel: 'All loans today',
        columns: { id: 'Loan ID', category: 'Loan Type', amount: 'Amount', date: 'Disbursed On' },
      },
      {
        id: 'todays-repayment',
        title: "Today's Repayments",
        icon: ReceiptText,
        permission: 'repayment:view',
        metrics: [
          { id: 'today', label: "Today's Repayment", period: 'today' },
          {
            id: 'current-month',
            label: 'Current Month Repayment',
            pageLabel: '{month} Repayment',
            period: 'current-month',
          },
          {
            id: 'previous-month',
            label: 'Previous Month Repayment',
            pageLabel: '{month} Repayment',
            period: 'previous-month',
          },
        ],
        headline: ['today'],
        headlineLabel: 'Principal + interest today',
        comparison: ['current-month', 'previous-month'],
        columns: { id: 'Loan ID', category: 'Period', amount: 'Amount Paid', date: 'Paid On' },
      },
      {
        id: 'todays-emi-due',
        title: "Today's EMI Due",
        icon: CalendarClock,
        permission: 'emi:view',
        metrics: [
          { id: 'total', label: 'All EMI Due', period: 'today' },
          { id: 'manual', label: 'Manual EMI', period: 'today' },
          { id: 'ecs', label: 'ECS Payment', period: 'today' },
        ],
        headline: ['total'],
        headlineLabel: 'All EMIs due today',
        breakdown: ['manual', 'ecs'],
        columns: { id: 'Loan ID', category: 'EMI Type', amount: 'EMI Amount', date: 'Due On' },
      },
      {
        id: 'todays-registration',
        title: "Today's Registrations",
        icon: UserPlus,
        permission: 'registration:view',
        metrics: [
          { id: 'android', label: 'Android', period: 'today' },
          { id: 'ios', label: 'iOS', period: 'today' },
          { id: 'web', label: 'Web', period: 'today' },
          {
            id: 'previous-month',
            label: 'Previous Month',
            pageLabel: '{month} Registrations',
            period: 'previous-month',
          },
        ],
        headline: ['android', 'ios', 'web'],
        headlineLabel: 'Today',
        columns: { id: 'User ID', category: 'Platform', date: 'Registered On' },
      },
      {
        id: 'upcoming-payments',
        title: 'Upcoming Payments',
        icon: CalendarRange,
        permission: 'emi:view',
        metrics: [
          { id: 'days-1-15', label: '1 to 15 Days', period: 'days-1-15' },
          { id: 'days-16-30', label: '16 to 30 Days', period: 'days-16-30' },
        ],
        headline: ['days-1-15', 'days-16-30'],
        headlineLabel: 'Next 30 days, principal',
        columns: { id: 'Loan ID', category: 'Window', amount: 'Principal', date: 'Due On' },
      },
    ],
  },
]

export const CARDS = CARD_GROUPS.flatMap((group) => group.cards)

export const findCard = (id?: string) => CARDS.find((card) => card.id === id)
