import { ClipboardList } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { PageHeader } from '../../components/layout/PageHeader'
import { DataTable } from '../../components/data/DataTable'
import { formatDate, formatNumber } from '../../lib/format'

export default function Readings() {
  const { data, loading, error, reload } = useAsyncData(() => api.list('readings'))
  const { data: meters } = useAsyncData(() => api.list('meters'))
  const { data: houses } = useAsyncData(() => api.list('houses'))
  const meterById = Object.fromEntries((meters || []).map((m) => [m.id, m]))
  const houseById = Object.fromEntries((houses || []).map((h) => [h.id, h]))

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Meter readings"
        description="All consumption readings across meters"
        icon={ClipboardList}
      />
      <DataTable
        columns={[
          { key: 'readingDate', header: 'Reading date', sortable: true, render: (r) => <span className="font-medium text-ink">{formatDate(r.readingDate)}</span> },
          { key: 'meterId', header: 'Meter', sortable: true, render: (r) => <span className="text-ink-2">{meterById[r.meterId]?.meterNumber || '—'}</span>, sortValue: (r) => meterById[r.meterId]?.meterNumber || '', searchValue: (r) => meterById[r.meterId]?.meterNumber || '' },
          { key: 'house', header: 'House', render: (r) => <span className="text-ink-2">{houseById[meterById[r.meterId]?.houseId]?.name || '—'}</span>, hideOnMobile: true },
          { key: 'previousReading', header: 'Previous', align: 'right', sortable: true, render: (r) => <span className="text-ink-2 tabular">{formatNumber(r.previousReading)}</span> },
          { key: 'currentReading', header: 'Current', align: 'right', sortable: true, render: (r) => <span className="text-ink-2 tabular">{formatNumber(r.currentReading)}</span> },
          { key: 'usage', header: 'Usage', align: 'right', sortable: true, render: (r) => <span className="tabular font-semibold text-primary-600 dark:text-primary-400">{formatNumber(r.usage)}</span> },
          { key: 'note', header: 'Note', render: (r) => <span className="text-ink-3">{r.note || '—'}</span>, hideOnMobile: true },
        ]}
        data={(data || []).slice().sort((a, b) => new Date(b.readingDate) - new Date(a.readingDate))}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search readings…"
        emptyState={{ icon: ClipboardList, title: 'No readings', description: 'Readings recorded on meters will appear here.' }}
      />
    </div>
  )
}