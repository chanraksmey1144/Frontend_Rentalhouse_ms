import { forwardRef, useId } from 'react'
import { Search } from 'lucide-react'
import { cn } from '../../lib/cn'
import { fieldBaseStyles } from './FormField'

export const TextInput = forwardRef(function TextInput(
  { error, className, leftIcon: LeftIcon, rightElement, type = 'text', ...props },
  ref,
) {
  const id = useId()
  return (
    <div className="relative">
      {LeftIcon && (
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-3">
          <LeftIcon className="size-4" aria-hidden="true" />
        </span>
      )}
      <input
        ref={ref}
        id={id}
        type={type}
        aria-invalid={error ? true : undefined}
        className={cn(
          fieldBaseStyles({ error }),
          LeftIcon && 'pl-9',
          rightElement && 'pr-10',
          className,
        )}
        {...props}
      />
      {rightElement && (
        <span className="absolute inset-y-0 right-2.5 flex items-center text-ink-3">
          {rightElement}
        </span>
      )}
    </div>
  )
})

export function SearchInput({ className, ...props }) {
  return <TextInput type="search" leftIcon={Search} className={cn('bg-subtle', className)} {...props} />
}