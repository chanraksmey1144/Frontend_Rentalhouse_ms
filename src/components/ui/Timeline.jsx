import { cn } from '../../lib/cn'
import { formatDateTime } from '../../lib/format'

const dotTones = {
  neutral: 'bg-ink-3',
  primary: 'bg-primary-500',
  success: 'bg-success-500',
  warning: 'bg-warning-500',
  danger: 'bg-danger-500',
  info: 'bg-info-500',
}

export function Timeline({ items, className }) {
  if (items.length === 0) return null
  return (
    <ol className={cn('flex flex-col', className)}>
      {items.map((item, index) => {
        const Icon = item.icon
        const tone = item.tone || 'neutral'
        return (
          <li key={item.id || index} className="relative flex gap-3 pb-5 last:pb-0">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full border border-edge bg-panel',
                  Icon ? 'text-ink-2' : dotTones[tone],
                )}
              >
                {Icon ? <Icon className="size-3.5" aria-hidden="true" /> : <span className="size-1.5 rounded-full bg-current" />}
              </span>
              {index < items.length - 1 && <span className="w-px flex-1 bg-edge" />}
            </div>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <p className="text-sm font-medium text-ink">{item.title}</p>
                {item.time && <span className="text-xs text-ink-3">{item.time}</span>}
              </div>
              {item.description && <p className="mt-0.5 text-xs text-ink-2">{item.description}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export function ActivityFeed({ items, emptyText = 'No recent activity' }) {
  if (items.length === 0) return <p className="py-6 text-center text-sm text-ink-3">{emptyText}</p>
  return (
    <ul className="flex flex-col">
      {items.map((item) => (
        <li key={item.id} className="flex items-start gap-3 border-b border-edge py-3 last:border-0">
          <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary-400" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-ink">{item.title}</p>
            <p className="mt-0.5 text-xs text-ink-2">{item.description}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-xs text-ink-3">{item.actor}</p>
            <p className="mt-0.5 text-[11px] text-ink-3">{formatDateTime(item.createdAt)}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}