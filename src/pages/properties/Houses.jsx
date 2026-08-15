import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, Plus } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/layout/PageHeader'
import { DataTable } from '../../components/data/DataTable'
import { RowActions } from '../../components/data/RowActions'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { ProgressBar } from '../../components/ui/Tooltip'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Badge } from '../../components/ui/Badge'

export default function Houses() {
  const navigate = useNavigate()
  const { showToast } = useApp()
  const { data, loading, error, reload } = useAsyncData(() => api.list('houses'))
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.remove('houses', deleteTarget.id)
      showToast({ title: 'House deleted', message: `${deleteTarget.name} was removed.`, tone: 'success' })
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
      key: 'name',
      header: 'House',
      sortable: true,
      render: (h) => (
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-500/15 dark:text-primary-300">
            <Building2 className="size-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium text-ink">{h.name}</p>
            <p className="truncate text-xs text-ink-3">{h.code}</p>
          </div>
        </div>
      ),
      searchValue: (h) => `${h.name} ${h.code}`,
    },
    {
      key: 'city',
      header: 'Location',
      sortable: true,
      render: (h) => (
        <span className="text-ink-2">
          {h.address}, {h.city}, {h.state}
        </span>
      ),
      hideOnMobile: true,
    },
    {
      key: 'totalRooms',
      header: 'Rooms',
      sortable: true,
      align: 'right',
      render: (h) => (
        <span className="tabular">
          {h.availableRooms}/{h.totalRooms}
        </span>
      ),
      searchValue: () => null,
    },
    {
      key: 'occupancy',
      header: 'Occupancy',
      sortable: false,
      render: (h) => {
        const rate = h.totalRooms ? Math.round((h.availableRooms / h.totalRooms) * 100) : 0
        return (
          <div className="flex w-28 items-center gap-2">
            <ProgressBar value={rate} tone="success" size="sm" className="flex-1" />
            <span className="text-xs text-ink-3 tabular">{100 - rate}%</span>
          </div>
        )
      },
      sortValue: (h) => (h.totalRooms ? h.availableRooms / h.totalRooms : 0),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (h) => <StatusBadge status={h.status} />,
    },
    {
      key: 'brandId',
      header: 'Brand',
      hideable: true,
      hideLabel: 'Brand',
      render: (h) => (h.brandId === 'brand_1' ? <Badge tone="neutral">Skyline</Badge> : <Badge tone="neutral">Oakwood</Badge>),
      hideOnMobile: true,
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Houses"
        description="Manage your residential properties and buildings"
        icon={Building2}
        actions={
          <Button variant="primary" leftIcon={Plus} onClick={() => navigate('/properties/houses/new')}>
            Add house
          </Button>
        }
      />
      <DataTable
        columns={columns}
        data={data || []}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search houses…"
        filters={[
          {
            key: 'status',
            label: 'All statuses',
            type: 'status',
            options: [
              { value: 'Active', label: 'Active' },
              { value: 'Inactive', label: 'Inactive' },
            ],
          },
        ]}
        onRowClick={(h) => navigate(`/properties/houses/${h.id}`)}
        rowActions={(h) => (
          <RowActions
            onView={() => navigate(`/properties/houses/${h.id}`)}
            onEdit={() => navigate(`/properties/houses/${h.id}/edit`)}
            onDelete={() => setDeleteTarget(h)}
          />
        )}
        emptyState={{
          icon: Building2,
          title: 'No houses yet',
          description: 'Add your first property to start managing rooms and tenants.',
          actionLabel: 'Add house',
          onAction: () => navigate('/properties/houses/new'),
        }}
      />
      <ConfirmDialog
        open={deleteTarget != null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete house"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This also affects its rooms and contracts.`}
      />
    </div>
  )
}