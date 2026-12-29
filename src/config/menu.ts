import {
  BookKey,
  ChartPie,
  FileText,
  HandCoins,
  Headset,
  LayoutDashboard,
  type LucideIcon,
  Scale,
  Settings,
  ShieldCheck,
  User2,
  UserClock,
} from 'lucide-react'

import type { Permission } from './access'

export interface MenuItem {
  label: string
  path: string
  icon: LucideIcon
  permission: Permission
  /** Other paths that should also highlight this item */
  alsoActiveOn?: string
  /** Shows a placeholder page. Remove it once the page has its own route in App.tsx. */
  comingSoon?: boolean
}

/** Side panel options. Add an entry here (and a route in App.tsx) for each new page. */
export const MENU: MenuItem[] = [
  {
    label: 'Dashboard',
    path: '/',
    icon: LayoutDashboard,
    permission: 'dashboard:view',
    alsoActiveOn: '/summary',
  },
  {
    label: 'Asset Quality Report',
    path: '/asset-quality',
    icon: ChartPie,
    permission: 'asset-quality:view',
    comingSoon: true,
  },
  {
    label: 'Users',
    path: '/user',
    icon: User2,
    permission: 'users:view',
    comingSoon: true,
  },
  {
    label: 'Pending User Stuck',
    path: '/pending-users',
    icon: UserClock,
    permission: 'pending-users:view',
    comingSoon: true,
  },
  {
    label: 'Manual Verification',
    path: '/manual-verification',
    icon: ShieldCheck,
    permission: 'manual-verification:view',
    comingSoon: true,
  },
  {
    label: 'Collection',
    path: '/collection',
    icon: HandCoins,
    permission: 'collection:view',
    comingSoon: true,
  },
  {
    label: 'Customer Service',
    path: '/customer-service',
    icon: Headset,
    permission: 'customer-service:view',
    comingSoon: true,
  },
  {
    label: 'Legal Cases',
    path: '/legal-cases',
    icon: Scale,
    permission: 'legal-cases:view',
    comingSoon: true,
  },
  {
    label: 'Reports',
    path: '/reports',
    icon: FileText,
    permission: 'reports:view',
    comingSoon: true,
  },
  {
    label: 'Access Control',
    path: '/access',
    icon: BookKey,
    permission: 'access:view',
  },
  {
    label: 'Settings',
    path: '/settings',
    icon: Settings,
    permission: 'settings:view',
    comingSoon: true,
  },
]
