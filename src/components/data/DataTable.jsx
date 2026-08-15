import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronDown, Columns3, Search, SlidersHorizontal, X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Button } from '../ui/Button'
import { Pagination } from '../ui/Pagination'
import { Select } from '../ui/Select'
import { StatusBadge } from '../ui/StatusBadge'
import { Checkbox } from '../ui/Checkbox'
import { TableSkeleton } from '../ui/Skeleton'
import { TableEmptyState } from '../ui/EmptyState'
import { ErrorState } from '../ui/ErrorState'
import { Dropdown } from '../ui/Dropdown'
import { Badge } from '../ui/Badge'

export function DataTable({
  columns,
  data = [],
  loading = false,
  error = null,
  onRetry,
  searchable = false,
  searchPlaceholder = 'Search…',
  filters = [],
  selectable = false,
  selected,
  onSelectionChange,
  getRowId = (row) => row.id,
  onRowClick,
  rowActions,
  emptyState,
  defaultSort,
  defaultPageSize = 10,
  pageSizeOptions,
  className,
  headerActions,
}) {
  const [query, setQuery] = useState('')
  const [activeFilters, setActiveFilters] = useState(() =>
    Object.fromEntries(filters.filter((f) => f.defaultValue != null).map((f) => [f.key, f.defaultValue])),
  )
  const [sort, setSort] = useState(defaultSort || null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(defaultPageSize)
  const [internalSelected, setInternalSelected] = useState([])
  const [hiddenColumns, setHiddenColumns] = useState([])

  const isControlled = selected != null && onSelectionChange != null
  const selectedIds = isControlled ? selected : internalSelected
  const setSelectedIds = isControlled ? onSelectionChange : setInternalSelected

  const activeFilterCount = Object.values(activeFilters).filter((v) => v != null && v !== '' && v !== 'all').length

  const processed = useMemo(() => {
    let rows = [...data]

    if (query.trim()) {
      const q = query.toLowerCase()
      rows = rows.filter((row) =>
        columns.some((col) => {
          const raw = col.searchValue ? col.searchValue(row) : row[col.key]
          return raw != null && String(raw).toLowerCase().includes(q)
        }),
      )
    }

    for (const filter of filters) {
      const value = activeFilters[filter.key]
      if (value == null || value === '' || value === 'all') continue
      rows = rows.filter((row) => filter.apply ? filter.apply(row, value) : String(row[filter.key]) === String(value))
    }

    if (sort) {
      const col = columns.find((c) => c.key === sort.key)
      rows.sort((a, b) => {
        const va = col?.sortValue ? col.sortValue(a) : a[sort.key]
        const vb = col?.sortValue ? col.sortValue(b) : b[sort.key]
        if (va == null && vb == null) return 0
        if (va == null) return 1
        if (vb == null) return -1
        if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * (sort.dir === 'asc' ? 1 : -1)
        return String(va).localeCompare(String(vb)) * (sort.dir === 'asc' ? 1 : -1)
      })
    }

    return rows
  }, [data, columns, query, activeFilters, filters, sort])

  const total = processed.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(page, totalPages)
  const visibleRows = processed.slice((safePage - 1) * pageSize, safePage * pageSize)
  const visibleIds = visibleRows.map(getRowId)

  const allVisibleSelected = visibleRows.length > 0 && visibleRows.every((row) => selectedIds.includes(getRowId(row)))

  function toggleSelectAll() {
    if (allVisibleSelected) {
      setSelectedIds(selectedIds.filter((id) => !visibleIds.includes(id)))
    } else {
      setSelectedIds([...new Set([...selectedIds, ...visibleIds])])
    }
  }

  function toggleRow(id) {
    setSelectedIds(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id])
  }

  function toggleSort(key) {
    setSort((prev) => {
      if (prev?.key === key) {
        return prev.dir === 'asc' ? { key, dir: 'desc' } : null
      }
      return { key, dir: 'asc' }
    })
  }

  function clearFilters() {
    setActiveFilters({})
    setQuery('')
    setPage(1)
  }

  const visibleColumns = columns.filter((col) => !col.hidden && !hiddenColumns.includes(col.key))

  function toggleColumnVisibility(key) {
    setHiddenColumns((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))
  }

  return (
    <div className={cn('overflow-hidden rounded-xl border border-edge bg-panel', className)}>
      {(searchable || filters.length > 0 || headerActions || selectable) && (
        <div className="flex flex-wrap items-center gap-2 border-b border-edge px-4 py-2.5">
          {searchable && (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute inset-y-0 left-3 size-4 text-ink-3" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setPage(1)
                }}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-8 w-full rounded-lg border border-edge-strong bg-subtle pl-9 pr-3 text-sm text-ink placeholder:text-ink-3 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
          )}
          {filters.map((filter) => (
            <div key={filter.key} className="w-full sm:w-auto">
              {filter.type === 'status' ? (
                <select
                  value={activeFilters[filter.key] ?? 'all'}
                  onChange={(e) => {
                    setActiveFilters((prev) => ({ ...prev, [filter.key]: e.target.value }))
                    setPage(1)
                  }}
                  aria-label={filter.label}
                  className="h-8 rounded-lg border border-edge-strong bg-panel px-2.5 pr-8 text-sm text-ink focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                >
                  <option value="all">{filter.label}</option>
                  {filter.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <Select
                  value={activeFilters[filter.key] ?? 'all'}
                  onChange={(e) => {
                    setActiveFilters((prev) => ({ ...prev, [filter.key]: e.target.value }))
                    setPage(1)
                  }}
                  aria-label={filter.label}
                  className="h-8"
                  options={[{ value: 'all', label: filter.label }, ...filter.options]}
                />
              )}
            </div>
          ))}
          {activeFilterCount > 0 && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="size-3.5" aria-hidden="true" />
              Clear
            </Button>
          )}
          <div className="ml-auto flex items-center gap-2">
            {selectable && selectedIds.length > 0 && (
              <Badge tone="primary">{selectedIds.length} selected</Badge>
            )}
            {headerActions}
            <ColumnVisibility
              columns={columns}
              hidden={hiddenColumns}
              onToggle={toggleColumnVisibility}
            />
          </div>
        </div>
      )}

      {error ? (
        <ErrorState title="Could not load data" description={error.message} onRetry={onRetry} />
      ) : loading ? (
        <TableSkeleton rows={7} columns={visibleColumns.length} />
      ) : total === 0 ? (
        <TableEmptyState
          colSpan={visibleColumns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0)}
          icon={emptyState?.icon}
          title={emptyState?.title || (query || activeFilterCount ? 'No matching records' : 'No records yet')}
          description={emptyState?.description || (query || activeFilterCount ? 'Try adjusting your search or filters.' : 'Create your first record to get started.')}
          actionLabel={emptyState?.actionLabel}
          onAction={emptyState?.onAction}
          compact={false}
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-max border-collapse text-sm">
            <thead>
              <tr className="border-b border-edge bg-subtle">
                {selectable && (
                  <th className="w-10 px-3 py-2.5">
                    <Checkbox checked={allVisibleSelected} onChange={toggleSelectAll} aria-label="Select all rows" />
                  </th>
                )}
                {visibleColumns.map((col) => (
                  <th
                    key={col.key}
                    style={col.width ? { width: col.width } : undefined}
                    className={cn(
                      'whitespace-nowrap px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-ink-3',
                      col.align === 'right' && 'text-right',
                      col.hideOnMobile && 'hidden md:table-cell',
                      col.sortable && 'cursor-pointer select-none hover:text-ink',
                    )}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.key)}
                        className="inline-flex items-center gap-1 uppercase"
                      >
                        {col.header}
                        {sort?.key === col.key ? (
                          sort.dir === 'asc' ? (
                            <ArrowUp className="size-3.5 text-primary-600" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="size-3.5 text-primary-600" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="size-3.5 opacity-40" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                ))}
                {rowActions && <th className="w-12 px-2 py-2.5" aria-label="Actions" />}
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr
                  key={getRowId(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    'border-b border-edge/70 transition-colors last:border-0',
                    onRowClick && 'cursor-pointer hover:bg-soft/70',
                    selectedIds.includes(getRowId(row)) && 'bg-primary-50/50 dark:bg-primary-500/5',
                  )}
                >
                  {selectable && (
                    <td className="px-3 py-2.5">
                      <Checkbox
                        checked={selectedIds.includes(getRowId(row))}
                        onChange={() => toggleRow(getRowId(row))}
                        aria-label={`Select row ${getRowId(row)}`}
                      />
                    </td>
                  )}
                  {visibleColumns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        'px-4 py-2.5 text-ink-2',
                        col.align === 'right' && 'text-right tabular',
                        col.hideOnMobile && 'hidden md:table-cell',
                        col.className,
                      )}
                    >
                      {col.render ? col.render(row) : row[col.key] ?? '—'}
                    </td>
                  ))}
                  {rowActions && (
                    <td className="px-2 py-2.5 text-right" onClick={(e) => e.stopPropagation()}>
                      {rowActions(row)}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && total > 0 && (
        <Pagination
          page={safePage}
          pageSize={pageSize}
          total={total}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size)
            setPage(1)
          }}
          pageSizeOptions={pageSizeOptions}
        />
      )}
    </div>
  )
}

function ColumnVisibility({ columns, hidden, onToggle }) {
  const hideable = columns.filter((c) => c.hideable)
  if (hideable.length === 0) return null
  return (
    <Dropdown
      align="end"
      width="w-56"
      trigger={
        <button
          type="button"
          aria-label="Toggle columns"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-edge-strong bg-panel px-2.5 text-sm text-ink-2 hover:bg-soft"
        >
          <Columns3 className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Columns</span>
          <ChevronDown className="size-3.5" aria-hidden="true" />
        </button>
      }
      items={[
        ...hideable.map((col) => ({
          label: col.hideLabel || col.header,
          onClick: () => onToggle(col.key),
        })),
        { divider: true },
        {
          label: 'Show all',
          onClick: () => hideable.forEach((col) => {
            if (hidden.includes(col.key)) onToggle(col.key)
          }),
        },
      ]}
    />
  )
}

export function FilterIndicator({ count }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-ink-3">
      <SlidersHorizontal className="size-3.5" aria-hidden="true" />
      {count} filters active
    </span>
  )
}

export { StatusBadge }