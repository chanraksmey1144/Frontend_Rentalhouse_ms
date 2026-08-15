import { forwardRef, useEffect, useState } from 'react'
import { cn } from '../../lib/cn'
import { fieldBaseStyles } from './FormField'

export const NumberInput = forwardRef(function NumberInput(
  { value, onChange, min, max, step: _step = 1, allowNegative = false, decimal = true, placeholder, className, error, ...props },
  ref,
) {
  const [text, setText] = useState(value == null ? '' : String(value))

  useEffect(() => {
    const next = value == null ? '' : String(value)
    setText((prev) => {
      if (prev === next) return prev
      const num = parseFloat(prev)
      if (Number.isFinite(num) && num === parseFloat(next)) return prev
      return next
    })
  }, [value])

  function handleChange(raw) {
    let cleaned = raw
    if (!decimal) {
      cleaned = cleaned.replace(/[^\d]/g, '')
    } else {
      cleaned = cleaned.replace(/[^\d.]/g, '')
      const parts = cleaned.split('.')
      if (parts.length > 2) cleaned = `${parts[0]}.${parts.slice(1).join('')}`
      const [intPart, ...dec] = cleaned.split('.')
      cleaned = dec.length ? `${intPart}.${dec.join('').slice(0, 2)}` : cleaned
    }
    if (!allowNegative && cleaned.startsWith('-')) cleaned = cleaned.replace('-', '')
    setText(cleaned)
    if (cleaned === '' || cleaned === '-' || cleaned === '.') {
      onChange?.(null)
      return
    }
    const parsed = parseFloat(cleaned)
    if (!Number.isFinite(parsed)) return
    if (min != null && parsed < min) return
    if (max != null && parsed > max) return
    onChange?.(parsed)
  }

  return (
    <input
      ref={ref}
      type="text"
      inputMode="decimal"
      value={text}
      onChange={(e) => handleChange(e.target.value)}
      placeholder={placeholder}
      aria-invalid={error ? true : undefined}
      className={cn(fieldBaseStyles({ error }), 'tabular', className)}
      {...props}
    />
  )
})