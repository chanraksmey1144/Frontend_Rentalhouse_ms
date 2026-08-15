import { cn } from '../../lib/cn'

export function Tooltip({ content, children, side = 'top', className }) {
  if (!content) return children
  return (
    <span className={cn('group/tip relative inline-flex', className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          'pointer-events-none absolute z-50 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-xs font-medium text-ink-inverse opacity-0 shadow-popover transition-opacity group-hover/tip:opacity-100 dark:bg-raised dark:border dark:border-edge',
          side === 'top' && 'bottom-full left-1/2 mb-1.5 -translate-x-1/2',
          side === 'bottom' && 'top-full left-1/2 mt-1.5 -translate-x-1/2',
          side === 'right' && 'left-full top-1/2 ml-1.5 -translate-y-1/2',
          side === 'left' && 'right-full top-1/2 mr-1.5 -translate-y-1/2',
        )}
      >
        {content}
      </span>
    </span>
  )
}

export function ProgressBar({ value, tone = 'primary', className, size = 'md' }) {
  const clamped = Math.max(0, Math.min(100, value))
  const tones = {
    primary: 'bg-primary-500',
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    danger: 'bg-danger-500',
    info: 'bg-info-500',
  }
  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        'w-full overflow-hidden rounded-full bg-soft',
        size === 'sm' ? 'h-1.5' : 'h-2',
        className,
      )}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-300', tones[tone])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}