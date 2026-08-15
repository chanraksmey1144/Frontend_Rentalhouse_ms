import { cn } from '../../lib/cn'

const tones = {
  neutral:
    'bg-soft text-ink-2 border-edge dark:bg-soft dark:text-ink-2 dark:border-edge',
  primary:
    'bg-primary-50 text-primary-700 border-primary-200 dark:bg-primary-500/10 dark:text-primary-300 dark:border-primary-500/25',
  success:
    'bg-success-50 text-success-700 border-success-200 dark:bg-success-500/10 dark:text-success-300 dark:border-success-500/25',
  warning:
    'bg-warning-50 text-warning-700 border-warning-200 dark:bg-warning-500/10 dark:text-warning-300 dark:border-warning-500/25',
  danger:
    'bg-danger-50 text-danger-700 border-danger-200 dark:bg-danger-500/10 dark:text-danger-300 dark:border-danger-500/25',
  info: 'bg-info-50 text-info-700 border-info-200 dark:bg-info-500/10 dark:text-info-300 dark:border-info-500/25',
}

export function Badge({ tone = 'neutral', className, children, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        tones[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  )
}