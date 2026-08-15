import { forwardRef } from 'react'
import { cn } from '../../lib/cn'

export const Checkbox = forwardRef(function Checkbox(
  { label, description, className, id: idProp, ...props },
  ref,
) {
  const id = idProp || `cb-${Math.random().toString(36).slice(2, 8)}`
  return (
    <label
      htmlFor={id}
      className={cn(
        'group flex cursor-pointer items-start gap-2.5 rounded-lg border border-transparent px-1 py-0.5',
        'hover:bg-soft',
        props.disabled && 'cursor-not-allowed opacity-60',
        className,
      )}
    >
      <input
        ref={ref}
        id={id}
        type="checkbox"
        className={cn(
          'peer mt-0.5 size-4 shrink-0 cursor-pointer appearance-none rounded border border-edge-strong bg-panel transition-colors',
          'checked:border-primary-600 checked:bg-primary-600 checked:dark:border-primary-500 checked:dark:bg-primary-500',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500',
          'disabled:cursor-not-allowed',
        )}
        {...props}
      />
      <span className="flex flex-col">
        {label && <span className="text-sm font-medium text-ink">{label}</span>}
        {description && <span className="text-xs text-ink-3">{description}</span>}
      </span>
    </label>
  )
})