import { cn } from '../../lib/cn'

export function Switch({ checked, onChange, disabled, id, label }) {
  const switchId = id || `sw-${Math.random().toString(36).slice(2, 8)}`
  return (
    <label
      htmlFor={switchId}
      className={cn(
        'inline-flex cursor-pointer items-center gap-2',
        disabled && 'cursor-not-allowed opacity-60',
      )}
    >
      <button
        type="button"
        role="switch"
        id={switchId}
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={cn(
          'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500',
          checked ? 'bg-primary-600 dark:bg-primary-500' : 'bg-edge-strong',
        )}
      >
        <span
          className={cn(
            'inline-block size-3.5 transform rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-[18px]' : 'translate-x-[3px]',
          )}
        />
      </button>
    </label>
  )
}