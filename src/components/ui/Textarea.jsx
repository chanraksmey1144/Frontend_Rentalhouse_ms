import { forwardRef, useId } from 'react'
import { cn } from '../../lib/cn'
import { fieldBaseStyles } from './FormField'

export const Textarea = forwardRef(function Textarea(
  { error, className, rows = 3, ...props },
  ref,
) {
  const id = useId()
  return (
    <textarea
      ref={ref}
      id={id}
      rows={rows}
      aria-invalid={error ? true : undefined}
      className={cn(fieldBaseStyles({ error }), 'h-auto min-h-20 py-2 leading-relaxed resize-y', className)}
      {...props}
    />
  )
})