import { Button } from './Button'
import { cn } from '../../lib/cn'

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  actionVariant = 'primary',
  className,
  compact = false,
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center',
        compact ? 'px-4 py-8' : 'px-6 py-14',
        className,
      )}
    >
      {Icon && (
        <div className="mb-3 flex size-12 items-center justify-center rounded-xl border border-edge bg-soft text-ink-3">
          <Icon className="size-6" aria-hidden="true" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-3">{description}</p>}
      {actionLabel && onAction && (
        <Button variant={actionVariant} onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

export function TableEmptyState({ colSpan, title = 'No records found', description, icon: Icon, actionLabel, onAction, compact }) {
  return (
    <tr>
      <td colSpan={colSpan}>
        <EmptyState
          icon={Icon}
          title={title}
          description={description}
          actionLabel={actionLabel}
          onAction={onAction}
          compact={compact}
        />
      </td>
    </tr>
  )
}