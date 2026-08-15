import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Wrench, Plus, Hammer } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/layout/PageHeader'
import { DataTable } from '../../components/data/DataTable'
import { Button } from '../../components/ui/Button'
import { StatusBadge, PriorityBadge } from '../../components/ui/StatusBadge'
import { Badge } from '../../components/ui/Badge'
import { formatDate } from '../../lib/format'
import { MAINTENANCE_STATUSES, MAINTENANCE_PRIORITIES } from '../../lib/status'

export default function Requests() {
  const navigate = useNavigate()
  const { showToast } = useApp()
  const { data, loading, error, reload } = useAsyncData(() => api.list('maintenanceRequests'))
  const { data: houses } = useAsyncData(() => api.list('houses'))
  const { data: rooms } = useAsyncData(() => api.list('rooms'))
  const { data: categories } = useAsyncData(() => api.list('maintenanceCategories'))
  const [creating, setCreating] = useState(false)

  const houseById = Object.fromEntries((houses || []).map((h) => [h.id, h]))
  const roomById = Object.fromEntries((rooms || []).map((r) => [r.id, r]))
  const categoryById = Object.fromEntries((categories || []).map((c) => [c.id, c]))

  async function handleQuickCreate() {
    setCreating(true)
    try {
      const created = await api.create('maintenanceRequests', {
        title: 'New maintenance request',
        houseId: (houses || [])[0]?.id || null,
        roomId: null,
        categoryId: (categories || [])[0]?.id || null,
        priority: 'Medium',
        status: 'Reported',
        description: '',
        reportedByType: 'Staff',
        tenantId: null,
        requestedDate: new Date().toISOString().slice(0, 10),
      })
      showToast({ title: 'Request created', message: 'Add the details to finish.', tone: 'success' })
      navigate(`/maintenance/requests/${created.id}/edit`)
    } catch (err) {
      showToast({ title: 'Create failed', message: err.message, tone: 'danger' })
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Maintenance requests"
        description="Issues reported across properties"
        icon={Wrench}
        actions={
          <Button variant="primary" leftIcon={Plus} onClick={handleQuickCreate} loading={creating}>
            New request
          </Button>
        }
      />
      <DataTable
        columns={[
          {
            key: 'title',
            header: 'Request',
            sortable: true,
            render: (r) => (
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-warning-300">
                  <Hammer className="size-4.5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{r.title}</p>
                  <p className="truncate text-xs text-ink-3">{r.requestNumber}</p>
                </div>
              </div>
            ),
            searchValue: (r) => `${r.title} ${r.requestNumber}`,
          },
          { key: 'houseId', header: 'House', sortable: true, render: (r) => <span className="text-ink-2">{houseById[r.houseId]?.name || '—'}</span>, sortValue: (r) => houseById[r.houseId]?.name || '', hideOnMobile: true },
          { key: 'roomId', header: 'Room', render: (r) => <span className="text-ink-2">{roomById[r.roomId]?.roomNumber || '—'}</span>, hideOnMobile: true },
          { key: 'categoryId', header: 'Category', render: (r) => <Badge tone="neutral">{categoryById[r.categoryId]?.name || '—'}</Badge> },
          { key: 'priority', header: 'Priority', render: (r) => <PriorityBadge priority={r.priority} /> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'requestedDate', header: 'Requested', sortable: true, render: (r) => <span className="text-ink-2">{formatDate(r.requestedDate)}</span> },
        ]}
        data={data || []}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search requests…"
        filters={[
          { key: 'status', label: 'All statuses', type: 'status', options: MAINTENANCE_STATUSES.map((s) => ({ value: s, label: s })) },
          { key: 'priority', label: 'All priorities', type: 'priority', options: MAINTENANCE_PRIORITIES.map((p) => ({ value: p, label: p })) },
        ]}
        onRowClick={(r) => navigate(`/maintenance/requests/${r.id}`)}
        emptyState={{
          icon: Wrench,
          title: 'No maintenance requests',
          description: 'Reported issues will appear here.',
          actionLabel: 'New request',
          onAction: handleQuickCreate,
        }}
      />
    </div>
  )
}