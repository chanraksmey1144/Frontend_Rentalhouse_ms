import { forwardRef, useEffect, useState } from 'react'
import { cn } from '../../lib/cn'
import { fieldBaseStyles } from './FormField'

export const CurrencyInput = forwardRef(function CurrencyInput(
  { value, onChange, min = 0, allowNegative = false, placeholder, className, error, currency = '$', ...props },
  ref,
) {
  const [focused, setFocused] = useState(false)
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
    let cleaned = raw.replace(/[^\d.]/g, '')
    const parts = cleaned.split('.')
    if (parts.length > 2) cleaned = `${parts[0]}.${parts.slice(1).join('')}`
    const [intPart, ...dec] = cleaned.split('.')
    cleaned = dec.length ? `${intPart}.${dec.join('').slice(0, 2)}` : cleaned
    if (!allowNegative && cleaned.startsWith('-')) cleaned = cleaned.replace('-', '')
    setText(cleaned)
    if (cleaned === '' || cleaned === '.') {
      onChange?.(null)
      return
    }
    const parsed = parseFloat(cleaned)
    if (!Number.isFinite(parsed)) return
    if (min != null && parsed < min) return
    onChange?.(parsed)
  }

  function formatText() {
    if (text === '' || text === '.') return ''
    const num = parseFloat(text)
    if (!Number.isFinite(num)) return text
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-ink-3">
        {currency}
      </span>
      <input
        ref={ref}
        type="text"
        inputMode="decimal"
        value={focused ? text : formatText()}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => handleChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        className={cn(fieldBaseStyles({ error }), 'pl-7 tabular', className)}
        {...props}
      />
    </div>
  )
})