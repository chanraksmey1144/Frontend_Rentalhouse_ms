import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2, Search, Command } from 'lucide-react'
import { searchIndex } from '../../services/api'
import { useClickOutside } from '../../hooks/useClickOutside'
import { Avatar } from '../ui/Avatar'

export function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const containerRef = useRef(null)
  const inputRef = useRef(null)
  const navigate = useNavigate()

  useClickOutside(containerRef, () => setOpen(false))

  useEffect(() => {
    if (!open) return undefined
    const timer = setTimeout(() => inputRef.current?.focus(), 50)
    return () => clearTimeout(timer)
  }, [open])

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([])
      setLoading(false)
      return undefined
    }
    setLoading(true)
    const timer = setTimeout(() => {
      searchIndex.global(query)
        .then((rows) => {
          setResults(rows)
          setActiveIndex(0)
        })
        .finally(() => setLoading(false))
    }, 250)
    return () => clearTimeout(timer)
  }, [query])

  function go(item) {
    setOpen(false)
    setQuery('')
    navigate(item.to)
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault()
      go(results[activeIndex])
    }
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-9 w-full items-center gap-2.5 rounded-lg border border-edge-strong bg-subtle px-3 text-sm text-ink-3 transition-colors hover:border-edge-strong hover:bg-soft hover:text-ink-2"
      >
        <Search className="size-4 shrink-0" aria-hidden="true" />
        <span className="flex-1 truncate text-left">Search houses, tenants, invoices…</span>
        <kbd className="hidden items-center gap-1 rounded border border-edge-strong bg-panel px-1.5 py-0.5 text-[11px] text-ink-3 sm:flex">
          <Command className="size-3" aria-hidden="true" />K
        </kbd>
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-edge-strong bg-panel shadow-popover animate-panel-in">
          <div className="flex items-center gap-2.5 border-b border-edge px-3.5 py-2.5">
            <Search className="size-4 shrink-0 text-ink-3" aria-hidden="true" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Type to search…"
              aria-label="Global search"
              className="w-full bg-transparent text-sm text-ink placeholder:text-ink-3 focus:outline-none"
            />
            {loading && <Loader2 className="size-4 shrink-0 animate-spin text-ink-3" aria-hidden="true" />}
          </div>

          <div className="max-h-80 overflow-y-auto py-1">
            {loading ? (
              <div className="px-4 py-6 text-center text-sm text-ink-3">Searching…</div>
            ) : query.trim().length < 2 ? (
              <div className="px-4 py-6 text-center text-sm text-ink-3">
                Type at least 2 characters to search
              </div>
            ) : results.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-ink-3">
                No results for “{query}”
              </div>
            ) : (
              results.map((item, index) => (
                <button
                  key={`${item.type}-${item.id}`}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => go(item)}
                  className={
                    index === activeIndex
                      ? 'flex w-full items-center gap-3 px-3.5 py-2 text-left bg-soft'
                      : 'flex w-full items-center gap-3 px-3.5 py-2 text-left'
                  }
                >
                  <span className="flex h-7 w-14 shrink-0 items-center justify-center rounded-md bg-subtle text-[11px] font-medium text-ink-2">
                    {item.type}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{item.label}</p>
                    {item.sub && <p className="truncate text-xs text-ink-3">{item.sub}</p>}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export { Avatar }