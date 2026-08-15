import { cn } from '../../lib/cn'

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  trend,
  trendDirection = 'up',
  trendTone = 'success',
  accent = false,
  className,
}) {
  return (
    <div
      className={cn(
        'rounded-xl border bg-panel p-4 transition-shadow hover:shadow-panel',
        accent ? 'border-primary-200 dark:border-primary-500/30' : 'border-edge',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-ink-3">{label}</p>
          <p className="mt-1.5 truncate text-2xl font-semibold tracking-tight text-ink tabular">
            {value}
          </p>
        </div>
        {Icon && (
          <span
            className={cn(
              'flex size-9 shrink-0 items-center justify-center rounded-lg',
              accent
                ? 'bg-primary-50 text-primary-600 dark:bg-primary-500/15 dark:text-primary-300'
                : 'bg-soft text-ink-2',
            )}
          >
            <Icon className="size-4.5" aria-hidden="true" />
          </span>
        )}
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-xs">
        {trend != null && (
          <span className={cn('font-medium', trendTone === 'danger' ? 'text-danger-600 dark:text-danger-400' : trendTone === 'warning' ? 'text-warning-600 dark:text-warning-400' : 'text-success-600 dark:text-success-400')}>
            {trendDirection === 'down' ? '↓' : '↑'} {trend}
          </span>
        )}
        {hint && <span className="truncate text-ink-3">{hint}</span>}
      </div>
    </div>
  )
}