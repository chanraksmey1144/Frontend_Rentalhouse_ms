import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/cn'

const variants = {
  primary:
    'bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800 disabled:bg-primary-300 disabled:hover:bg-primary-300 dark:bg-primary-500 dark:hover:bg-primary-400 dark:active:bg-primary-300 dark:disabled:bg-primary-800 dark:disabled:hover:bg-primary-800 dark:text-white',
  secondary:
    'bg-soft text-ink hover:bg-edge-strong/70 active:bg-edge-strong dark:hover:bg-soft disabled:opacity-50',
  outline:
    'border border-edge-strong bg-panel text-ink hover:bg-soft hover:border-edge-strong active:bg-subtle disabled:opacity-50',
  ghost: 'text-ink-2 hover:bg-soft hover:text-ink active:bg-subtle disabled:opacity-50',
  danger:
    'bg-danger-600 text-white hover:bg-danger-700 active:bg-danger-800 disabled:bg-danger-300 disabled:hover:bg-danger-300 dark:bg-danger-500 dark:hover:bg-danger-400 dark:disabled:bg-danger-800',
  dangerOutline:
    'border border-danger-300 bg-panel text-danger-700 hover:bg-danger-50 dark:border-danger-500/40 dark:text-danger-300 dark:hover:bg-danger-500/10 disabled:opacity-50',
  success:
    'bg-success-600 text-white hover:bg-success-700 active:bg-success-800 disabled:opacity-50 dark:bg-success-500 dark:hover:bg-success-400',
}

const sizes = {
  sm: 'h-8 px-2.5 text-xs gap-1.5',
  md: 'h-9 px-3.5 text-sm gap-2',
  lg: 'h-10 px-4 text-sm gap-2',
  iconSm: 'h-8 w-8 p-0',
  iconMd: 'h-9 w-9 p-0',
}

export function Spinner({ className }) {
  return <Loader2 className={cn('size-4 animate-spin', className)} aria-hidden="true" />
}

export function Button({
  variant = 'secondary',
  size = 'md',
  loading = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center rounded-lg font-medium transition-colors duration-150',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500',
        'disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {loading ? (
        <Spinner />
      ) : (
        LeftIcon && <LeftIcon className={size.startsWith('icon') ? 'size-4' : 'size-4'} aria-hidden="true" />
      )}
      {children}
      {!loading && RightIcon && <RightIcon className="size-4" aria-hidden="true" />}
    </button>
  )
}