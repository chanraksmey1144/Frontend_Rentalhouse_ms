import {
  LayoutDashboard,
  Building2,
  DoorOpen,
  Layers,
  Wifi,
  Users,
  FileText,
  RefreshCw,
  PiggyBank,
  Receipt,
  CreditCard,
  RotateCcw,
  Wallet,
  Zap,
  Gauge,
  ClipboardList,
  Calculator,
  Wrench,
  Tags,
  Banknote,
  FolderOpen,
  UserCog,
  Shield,
  Lock,
  Bell,
  BarChart3,
  Bot,
  Settings,
  ScrollText,
} from 'lucide-react'

export const navigation = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
      { label: 'Notifications', to: '/notifications', icon: Bell },
      { label: 'Reports', to: '/reports', icon: BarChart3 },
      { label: 'AI Assistant', to: '/assistant', icon: Bot },
    ],
  },
  {
    label: 'Properties',
    items: [
      { label: 'Houses', to: '/properties/houses', icon: Building2 },
      { label: 'Rooms', to: '/properties/rooms', icon: DoorOpen },
      { label: 'Room Types', to: '/properties/room-types', icon: Layers },
      { label: 'Amenities', to: '/properties/amenities', icon: Wifi },
    ],
  },
  {
    label: 'Tenants',
    items: [{ label: 'Tenants', to: '/tenants', icon: Users }],
  },
  {
    label: 'Rentals',
    items: [
      { label: 'Contracts', to: '/rentals/contracts', icon: FileText },
      { label: 'Renewals', to: '/rentals/renewals', icon: RefreshCw },
      { label: 'Deposits', to: '/rentals/deposits', icon: PiggyBank },
    ],
  },
  {
    label: 'Billing',
    items: [
      { label: 'Invoices', to: '/billing/invoices', icon: Receipt },
      { label: 'Payments', to: '/billing/payments', icon: CreditCard },
      { label: 'Refunds', to: '/billing/refunds', icon: RotateCcw },
      { label: 'Payment Methods', to: '/billing/payment-methods', icon: Wallet },
    ],
  },
  {
    label: 'Utilities',
    items: [
      { label: 'Utility Types', to: '/utilities/types', icon: Zap },
      { label: 'Meters', to: '/utilities/meters', icon: Gauge },
      { label: 'Readings', to: '/utilities/readings', icon: ClipboardList },
      { label: 'Rates', to: '/utilities/rates', icon: Calculator },
    ],
  },
  {
    label: 'Maintenance',
    items: [
      { label: 'Requests', to: '/maintenance/requests', icon: Wrench },
      { label: 'Categories', to: '/maintenance/categories', icon: Tags },
    ],
  },
  {
    label: 'Expenses',
    items: [
      { label: 'Expenses', to: '/expenses', icon: Banknote },
      { label: 'Categories', to: '/expenses/categories', icon: FolderOpen },
    ],
  },
  {
    label: 'Users & Access',
    items: [
      { label: 'Users', to: '/users', icon: UserCog },
      { label: 'Roles', to: '/roles', icon: Shield },
      { label: 'Permissions', to: '/permissions', icon: Lock },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Settings', to: '/settings', icon: Settings },
      { label: 'Audit Logs', to: '/audit-logs', icon: ScrollText },
    ],
  },
]

export function findNavItem(pathname) {
  for (const group of navigation) {
    for (const item of group.items) {
      if (pathname === item.to || pathname.startsWith(`${item.to}/`)) {
        return { group, item }
      }
    }
  }
  return null
}

export function buildBreadcrumbs(pathname) {
  const found = findNavItem(pathname)
  if (!found) return [{ label: 'Dashboard', to: '/dashboard' }]
  return [{ label: found.group.label }, { label: found.item.label, to: found.item.to }]
}