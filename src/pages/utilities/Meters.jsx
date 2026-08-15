import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Gauge, Plus } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/layout/PageHeader'
import { DataTable } from '../../components/data/DataTable'
import { RowActions } from '../../components/data/RowActions'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Badge } from '../../components/ui/Badge'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { formatDate } from '../../lib/format'
import { METER_STATUSES } from '../../lib/status'

const typeName = { ut_1: 'Electricity', ut_2: 'Water', ut_3: 'Gas', ut_4: 'Trash' }

export default function Meters() {
  const navigate = useNavigate()
  const { showToast } = useApp()
  const { data, loading, error, reload } = useAsyncData(() => api.list('meters'))
  const { data: houses } = useAsyncData(() => api.list('houses'))
  const { data: rooms } = useAsyncData(() => api.list('rooms'))
  const { data: utilityTypes } = useAsyncData(() => api.list('utilityTypes'))
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const houseById = Object.fromEntries((houses || []).map((h) => [h.id, h]))
  const roomById = Object.fromEntries((rooms || []).map((r) => [r.id, r]))
  const typeById = Object.fromEntries((utilityTypes || []).map((t) => [t.id, t]))

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.remove('meters', deleteTarget.id)
      showToast({ title: 'Meter deleted', message: `${deleteTarget.meterNumber} was removed.`, tone: 'success' })
      setDeleteTarget(null)
      reload()
    } catch (err) {
      showToast({ title: 'Delete failed', message: err.message, tone: 'danger' })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Utility meters"
        description="Meters installed across properties"
        icon={Gauge}
        actions={
          <Button variant="primary" leftIcon={Plus} onClick={() => navigate('/utilities/meters/new')}>
            Add meter
          </Button>
        }
      />
      <DataTable
        columns={[
          {
            key: 'meterNumber',
            header: 'Meter',
            sortable: true,
            render: (m) => (
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-info-50 text-info-600 dark:bg-info-500/15 dark:text-info-300">
                  <Gauge className="size-4.5" aria-hidden="true" />
                </span>
                <span className="font-medium text-ink">{m.meterNumber}</span>
              </div>
            ),
            searchValue: (m) => m.meterNumber,
          },
          { key: 'houseId', header: 'House', sortable: true, render: (m) => <span className="text-ink-2">{houseById[m.houseId]?.name || '—'}</span>, sortValue: (m) => houseById[m.houseId]?.name || '', hideOnMobile: true },
          { key: 'roomId', header: 'Room', render: (m) => <span className="text-ink-2">{roomById[m.roomId]?.roomNumber || 'Building'}</span> },
          { key: 'utilityTypeId', header: 'Utility', sortable: true, render: (m) => <Badge tone="neutral">{typeById[m.utilityTypeId]?.name || typeName[m.utilityTypeId] || '—'}</Badge>, sortValue: (m) => typeById[m.utilityTypeId]?.name || '' },
          { key: 'installedDate', header: 'Installed', sortable: true, render: (m) => <span className="text-ink-2">{formatDate(m.installedDate)}</span>, hideOnMobile: true },
          { key: 'status', header: 'Status', render: (m) => <StatusBadge status={m.status} /> },
        ]}
        data={data || []}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search meters…"
        filters={[
          {
            key: 'status',
            label: 'All statuses',
            type: 'status',
            options: METER_STATUSES.map((s) => ({ value: s, label: s })),
          },
        ]}
        onRowClick={(m) => navigate(`/utilities/meters/${m.id}`)}
        rowActions={(m) => (
          <RowActions
            onView={() => navigate(`/utilities/meters/${m.id}`)}
            onEdit={() => navigate(`/utilities/meters/${m.id}/edit`)}
            onDelete={() => setDeleteTarget(m)}
          />
        )}
        emptyState={{
          icon: Gauge,
          title: 'No meters',
          description: 'Add utility meters to track consumption.',
          actionLabel: 'Add meter',
          onAction: () => navigate('/utilities/meters/new'),
        }}
      />
      <ConfirmDialog
        open={deleteTarget != null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete meter"
        message={`Delete meter ${deleteTarget?.meterNumber}? Its readings will be removed.`}
      />
    </div>
  )
}