import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DoorOpen, Plus } from 'lucide-react'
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
import { formatCurrency } from '../../lib/format'
import { ROOM_STATUSES } from '../../lib/status'

export default function Rooms() {
  const navigate = useNavigate()
  const { showToast } = useApp()
  const { data: rooms, loading, error, reload } = useAsyncData(() => api.list('rooms'))
  const { data: houses } = useAsyncData(() => api.list('houses'))
  const { data: roomTypes } = useAsyncData(() => api.list('roomTypes'))
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const houseById = Object.fromEntries((houses || []).map((h) => [h.id, h]))
  const typeById = Object.fromEntries((roomTypes || []).map((t) => [t.id, t]))

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.remove('rooms', deleteTarget.id)
      showToast({ title: 'Room deleted', message: `${deleteTarget.name} was removed.`, tone: 'success' })
      setDeleteTarget(null)
      reload()
    } catch (err) {
      showToast({ title: 'Delete failed', message: err.message, tone: 'danger' })
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    {
      key: 'roomNumber',
      header: 'Room',
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-soft text-ink-2">
            <DoorOpen className="size-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-medium text-ink">{r.roomNumber}</p>
            <p className="truncate text-xs text-ink-3">{r.name}</p>
          </div>
        </div>
      ),
      searchValue: (r) => `${r.roomNumber} ${r.name}`,
    },
    {
      key: 'houseId',
      header: 'House',
      sortable: true,
      render: (r) => <span className="text-ink-2">{houseById[r.houseId]?.name || '—'}</span>,
      sortValue: (r) => houseById[r.houseId]?.name || '',
      hideOnMobile: true,
    },
    {
      key: 'roomTypeId',
      header: 'Type',
      sortable: true,
      render: (r) => <Badge tone="neutral">{typeById[r.roomTypeId]?.name || '—'}</Badge>,
      sortValue: (r) => typeById[r.roomTypeId]?.name || '',
    },
    { key: 'floor', header: 'Floor', sortable: true, align: 'right' },
    {
      key: 'monthlyRent',
      header: 'Monthly rent',
      sortable: true,
      align: 'right',
      render: (r) => <span className="tabular font-medium text-ink">{formatCurrency(r.monthlyRent)}</span>,
    },
    { key: 'capacity', header: 'Capacity', sortable: true, align: 'right', hideOnMobile: true },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ]

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Rooms"
        description="Units across all houses with pricing and status"
        icon={DoorOpen}
        actions={
          <Button variant="primary" leftIcon={Plus} onClick={() => navigate('/properties/rooms/new')}>
            Add room
          </Button>
        }
      />
      <DataTable
        columns={columns}
        data={rooms || []}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search rooms…"
        filters={[
          {
            key: 'status',
            label: 'All statuses',
            type: 'status',
            options: ROOM_STATUSES.map((s) => ({ value: s, label: s })),
          },
          {
            key: 'houseId',
            label: 'All houses',
            options: (houses || []).map((h) => ({ value: h.id, label: h.name })),
          },
        ]}
        onRowClick={(r) => navigate(`/properties/rooms/${r.id}`)}
        rowActions={(r) => (
          <RowActions
            onView={() => navigate(`/properties/rooms/${r.id}`)}
            onEdit={() => navigate(`/properties/rooms/${r.id}/edit`)}
            onDelete={() => setDeleteTarget(r)}
          />
        )}
        emptyState={{
          icon: DoorOpen,
          title: 'No rooms yet',
          description: 'Add your first room to start leasing units.',
          actionLabel: 'Add room',
          onAction: () => navigate('/properties/rooms/new'),
        }}
      />
      <ConfirmDialog
        open={deleteTarget != null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete room"
        message={`Are you sure you want to delete "${deleteTarget?.name}" (${deleteTarget?.roomNumber})?`}
      />
    </div>
  )
}