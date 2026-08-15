import { AlertCircle } from 'lucide-react'
import { cn } from '../../lib/cn'

export function FormField({
  label,
  htmlFor,
  required,
  hint,
  error,
  id,
  className,
  children,
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label
          htmlFor={htmlFor || id}
          className="text-[13px] font-medium text-ink-2 leading-none"
        >
          {label}
          {required && (
            <span className="ml-0.5 text-danger-600 dark:text-danger-400" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <p className="flex items-start gap-1 text-xs text-danger-600 dark:text-danger-400">
          <AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden="true" />
          <span role="alert">{error}</span>
        </p>
      ) : hint ? (
        <p className="text-xs text-ink-3">{hint}</p>
      ) : null}
    </div>
  )
}

export function fieldBaseStyles({ error, className } = {}) {
  return cn(
    'w-full rounded-lg border bg-panel px-3 text-sm text-ink placeholder:text-ink-3/70 transition-colors',
    'h-9',
    'border-edge-strong hover:border-edge-strong focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20',
    'disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-3',
    error && 'border-danger-500 focus:border-danger-500 focus:ring-danger-500/20 hover:border-danger-500',
    className,
  )
}