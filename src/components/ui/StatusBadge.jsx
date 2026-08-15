import {
  Ban,
  CheckCircle2,
  Circle,
  Clock,
  AlertTriangle,
  AlertCircle,
  UserCheck,
  Activity,
  Loader2,
  RotateCcw,
  Mail,
  MailOpen,
  Home,
  Star,
} from 'lucide-react'
import { getStatus, getPriority } from '../../lib/status'
import { cn } from '../../lib/cn'

const toneClasses = {
  neutral: 'text-ink-2 dark:text-ink-3',
  primary: 'text-primary-700 dark:text-primary-300',
  success: 'text-success-700 dark:text-success-300',
  warning: 'text-warning-700 dark:text-warning-300',
  danger: 'text-danger-700 dark:text-danger-300',
  info: 'text-info-700 dark:text-info-300',
}

const toneDot = {
  neutral: 'bg-ink-3 dark:bg-ink-3',
  primary: 'bg-primary-500',
  success: 'bg-success-500',
  warning: 'bg-warning-500',
  danger: 'bg-danger-500',
  info: 'bg-info-500',
}

function iconFor(status) {
  switch (status?.toLowerCase()) {
    case 'active':
    case 'available':
    case 'paid':
    case 'completed':
    case 'resolved':
    case 'valid':
    case 'enabled':
    case 'renewed':
    case 'delivered':
    case 'success':
      return CheckCircle2
    case 'inactive':
    case 'cancelled':
    case 'disabled':
    case 'expired':
    case 'failed':
    case 'vacant':
      return status?.toLowerCase() === 'vacant' ? Home : Ban
    case 'maintenance':
    case 'suspended':
    case 'unpaid':
      return AlertTriangle
    case 'pending':
    case 'partial':
    case 'overdue':
    case 'reported':
    case 'expiring soon':
      return status?.toLowerCase() === 'overdue' ? AlertCircle : Clock
    case 'assigned':
    case 'occupied':
      return UserCheck
    case 'in progress':
    case 'processing':
      return Loader2
    case 'refunded':
      return RotateCcw
    case 'unread':
      return Mail
    case 'read':
      return MailOpen
    case 'primary':
    case 'default':
      return Star
    case 'sent':
      return Activity
    default:
      return Circle
  }
}

export function StatusBadge({ status, size = 'md', className, withIcon = true }) {
  const config = getStatus(status)
  if (!config) return null
  const Icon = withIcon ? iconFor(status) : null
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-medium whitespace-nowrap',
        'bg-subtle border-edge',
        size === 'sm' ? 'text-[11px] leading-4' : 'text-xs',
        toneClasses[config.tone],
        className,
      )}
    >
      {Icon ? (
        <Icon className={size === 'sm' ? 'size-3' : 'size-3.5'} aria-hidden="true" />
      ) : (
        <span className={cn('size-1.5 rounded-full', toneDot[config.tone])} aria-hidden="true" />
      )}
      {config.label}
    </span>
  )
}

export function PriorityBadge({ priority, className }) {
  const config = getPriority(priority)
  if (!config) return null
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap bg-subtle border-edge',
        toneClasses[config.tone],
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', toneDot[config.tone])} aria-hidden="true" />
      {config.label}
    </span>
  )
}