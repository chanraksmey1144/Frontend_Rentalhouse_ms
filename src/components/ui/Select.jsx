import { forwardRef, useId } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/cn'
import { fieldBaseStyles } from './FormField'

export const Select = forwardRef(function Select(
  { options, placeholder = 'Select…', error, className, value, children, ...props },
  ref,
) {
  const id = useId()
  return (
    <div className="relative">
      <select
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        className={cn(
          fieldBaseStyles({ error }),
          'appearance-none pr-9 [&>option]:bg-panel [&>option]:text-ink',
          value === '' || value == null ? 'text-ink-3/70' : '',
          className,
        )}
        value={value ?? ''}
        {...props}
      >
        <option value="">{placeholder}</option>
        {children
          ? children
          : options?.map((opt) => {
              const label = typeof opt === 'object' ? opt.label : opt
              const val = typeof opt === 'object' ? (opt.value ?? opt.id) : opt
              return (
                <option key={val} value={val}>
                  {label}
                </option>
              )
            })}
      </select>
      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-ink-3">
        <ChevronDown className="size-4" aria-hidden="true" />
      </span>
    </div>
  )
})