import { forwardRef } from 'react'
import { Calendar } from 'lucide-react'
import { cn } from '../../lib/cn'
import { fieldBaseStyles } from './FormField'

export const DateInput = forwardRef(function DateInput(
  { error, className, ...props },
  ref,
) {
  return (
    <div className="relative">
      <input
        ref={ref}
        type="date"
        aria-invalid={error ? true : undefined}
        className={cn(
          fieldBaseStyles({ error }),
          '[&::-webkit-calendar-picker-indicator]:opacity-60 [&::-webkit-calendar-picker-indicator]:hover:opacity-100',
          'dark:[color-scheme:dark]',
          className,
        )}
        {...props}
      />
      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-ink-3">
        <Calendar className="size-4" aria-hidden="true" />
      </span>
    </div>
  )
})