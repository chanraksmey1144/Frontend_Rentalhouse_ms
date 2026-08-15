import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../lib/cn'

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50],
  className,
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  if (total === 0) return null

  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  function pageNumbers() {
    const pages = []
    const start = Math.max(1, page - 2)
    const end = Math.min(totalPages, page + 2)
    for (let i = start; i <= end; i += 1) pages.push(i)
    return pages
  }

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 border-t border-edge px-4 py-3',
        className,
      )}
    >
      <div className="flex items-center gap-2 text-xs text-ink-3">
        <label className="flex items-center gap-1.5">
          Rows per page
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange?.(Number(e.target.value))}
            className="h-7 rounded-md border border-edge-strong bg-panel px-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
        <span className="tabular">
          {from}–{to} of {total}
        </span>
      </div>

      <nav aria-label="Pagination" className="flex items-center gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange?.(page - 1)}
          aria-label="Previous page"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-ink-2 hover:bg-soft hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        {pageNumbers()[0] > 1 && (
          <button
            type="button"
            onClick={() => onPageChange?.(1)}
            className="inline-flex h-7 min-w-7 items-center justify-center rounded-md px-1.5 text-xs text-ink-2 hover:bg-soft"
          >
            1
          </button>
        )}
        {pageNumbers()[0] > 2 && <span className="px-1 text-xs text-ink-3">…</span>}
        {pageNumbers().map((num) => (
          <button
            key={num}
            type="button"
            aria-current={num === page ? 'page' : undefined}
            onClick={() => onPageChange?.(num)}
            className={cn(
              'inline-flex h-7 min-w-7 items-center justify-center rounded-md px-1.5 text-xs font-medium',
              num === page
                ? 'bg-primary-600 text-white dark:bg-primary-500'
                : 'text-ink-2 hover:bg-soft hover:text-ink',
            )}
          >
            {num}
          </button>
        ))}
        {pageNumbers()[pageNumbers().length - 1] < totalPages - 1 && (
          <span className="px-1 text-xs text-ink-3">…</span>
        )}
        {pageNumbers()[pageNumbers().length - 1] < totalPages && (
          <button
            type="button"
            onClick={() => onPageChange?.(totalPages)}
            className="inline-flex h-7 min-w-7 items-center justify-center rounded-md px-1.5 text-xs text-ink-2 hover:bg-soft"
          >
            {totalPages}
          </button>
        )}
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange?.(page + 1)}
          aria-label="Next page"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-ink-2 hover:bg-soft hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  )
}