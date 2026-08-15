import { forwardRef, useEffect, useId, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Loader2, Search, X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { fieldBaseStyles } from './FormField'
import { useClickOutside } from '../../hooks/useClickOutside'

export const SearchableSelect = forwardRef(function SearchableSelect(
  {
    value,
    onChange,
    options = [],
    loadOptions,
    getOptionLabel = (opt) => (opt && typeof opt === 'object' ? opt.name || opt.label || opt.id : String(opt)),
    getOptionValue = (opt) => (opt && typeof opt === 'object' ? opt.id ?? opt.value : opt),
    placeholder = 'Select…',
    emptyText = 'No options found',
    error,
    disabled,
    searchable = true,
    clearable = true,
    className,
    ...props
  },
  ref,
) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [loaded, setLoaded] = useState(null)
  const [loading, setLoading] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const containerRef = useRef(null)
  const listRef = useRef(null)
  const searchRef = useRef(null)

  const source = loaded ?? options

  const filtered = useMemo(() => {
    if (!searchable || !query.trim()) return source
    const q = query.toLowerCase()
    return source.filter((opt) => getOptionLabel(opt).toLowerCase().includes(q))
  }, [source, query, searchable, getOptionLabel])

  useEffect(() => {
    if (open && loadOptions && !loaded) {
      setLoading(true)
      Promise.resolve(loadOptions())
        .then((rows) => setLoaded(rows))
        .catch(() => setLoaded([]))
        .finally(() => setLoading(false))
    }
  }, [open, loadOptions, loaded])

  useEffect(() => {
    if (open) {
      setActiveIndex(0)
      setTimeout(() => searchRef.current?.focus(), 0)
    } else {
      setQuery('')
    }
  }, [open])

  useClickOutside(containerRef, () => setOpen(false))

  const selectedLabel = useMemo(() => {
    const found = source.find((opt) => String(getOptionValue(opt)) === String(value))
    return found ? getOptionLabel(found) : null
  }, [source, value, getOptionValue, getOptionLabel])

  function selectOption(opt) {
    onChange?.(getOptionValue(opt))
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative" {...props}>
      <button
        type="button"
        id={id}
        ref={ref}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={error ? true : undefined}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          fieldBaseStyles({ error, className }),
          'flex items-center justify-between gap-2 text-left',
          selectedLabel == null && 'text-ink-3/70',
          open && 'border-primary-500 ring-2 ring-primary-500/20',
        )}
      >
        <span className="truncate">{selectedLabel || placeholder}</span>
        <span className="flex shrink-0 items-center gap-1">
          {clearable && value != null && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="Clear selection"
              onClick={(e) => {
                e.stopPropagation()
                onChange?.(null)
              }}
              className="rounded p-0.5 text-ink-3 hover:bg-soft hover:text-ink"
            >
              <X className="size-3.5" aria-hidden="true" />
            </span>
          )}
          <ChevronDown className={cn('size-4 text-ink-3 transition-transform', open && 'rotate-180')} aria-hidden="true" />
        </span>
      </button>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full min-w-56 overflow-hidden rounded-lg border border-edge-strong bg-panel shadow-popover animate-panel-in">
          {searchable && (
            <div className="flex items-center gap-2 border-b border-edge px-3 py-2">
              <Search className="size-4 text-ink-3" aria-hidden="true" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActiveIndex(0)
                }}
                placeholder="Search…"
                className="w-full bg-transparent text-sm text-ink placeholder:text-ink-3 focus:outline-none"
              />
            </div>
          )}
          <div
            ref={listRef}
            role="listbox"
            aria-label="Options"
            className="max-h-60 overflow-y-auto py-1"
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2 px-4 py-6 text-sm text-ink-3">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Loading…
              </div>
            ) : filtered.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-ink-3">{emptyText}</div>
            ) : (
              filtered.map((opt, index) => {
                const isSelected = String(getOptionValue(opt)) === String(value)
                return (
                  <button
                    key={getOptionValue(opt)}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => selectOption(opt)}
                    onMouseEnter={() => setActiveIndex(index)}
                    className={cn(
                      'flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm',
                      activeIndex === index && 'bg-soft',
                      isSelected ? 'font-medium text-primary-700 dark:text-primary-300' : 'text-ink',
                    )}
                  >
                    <span className="truncate">{getOptionLabel(opt)}</span>
                    {isSelected && <Check className="size-4 shrink-0" aria-hidden="true" />}
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
})