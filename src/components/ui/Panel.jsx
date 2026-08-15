import { cn } from '../../lib/cn'

export function Panel({ title, description, icon: Icon, actions, children, className, bodyClassName, noPadding }) {
  return (
    <section className={cn('overflow-hidden rounded-xl border border-edge bg-panel', className)}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-3 border-b border-edge px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {Icon && (
              <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-soft text-ink-2">
                <Icon className="size-4" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-ink">{title}</h3>
              {description && <p className="truncate text-xs text-ink-3">{description}</p>}
            </div>
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={cn(noPadding ? '' : 'p-4', bodyClassName)}>{children}</div>
    </section>
  )
}

export function FormSection({ title, description, children, className }) {
  return (
    <section className={cn('rounded-xl border border-edge bg-panel p-5', className)}>
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        {description && <p className="mt-0.5 text-xs text-ink-3">{description}</p>}
      </div>
      {children}
    </section>
  )
}

export function FormGrid({ columns = 2, children, className }) {
  return (
    <div
      className={cn(
        'grid gap-4',
        columns === 1 && 'grid-cols-1',
        columns === 2 && 'grid-cols-1 sm:grid-cols-2',
        columns === 3 && 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
        columns === 4 && 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4',
        className,
      )}
    >
      {children}
    </div>
  )
}