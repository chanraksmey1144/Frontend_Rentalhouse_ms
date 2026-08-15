import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileText, Plus } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/layout/PageHeader'
import { DataTable } from '../../components/data/DataTable'
import { RowActions } from '../../components/data/RowActions'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { AvatarStack } from '../../components/ui/Avatar'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { formatDate, formatCurrency } from '../../lib/format'
import { CONTRACT_STATUSES } from '../../lib/status'

export default function Contracts() {
  const navigate = useNavigate()
  const { showToast } = useApp()
  const { data, loading, error, reload } = useAsyncData(() => api.list('contracts'))
  const { data: tenants } = useAsyncData(() => api.list('tenants'))
  const { data: houses } = useAsyncData(() => api.list('houses'))
  const { data: rooms } = useAsyncData(() => api.list('rooms'))
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const tenantById = Object.fromEntries((tenants || []).map((t) => [t.id, t]))
  const houseById = Object.fromEntries((houses || []).map((h) => [h.id, h]))
  const roomById = Object.fromEntries((rooms || []).map((r) => [r.id, r]))

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.remove('contracts', deleteTarget.id)
      showToast({ title: 'Contract deleted', message: `${deleteTarget.contractNumber} was removed.`, tone: 'success' })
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
      key: 'contractNumber',
      header: 'Contract',
      sortable: true,
      render: (c) => (
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-500/15 dark:text-primary-300">
            <FileText className="size-4.5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-medium text-ink">{c.contractNumber}</p>
            <p className="text-xs text-ink-3">Due day {c.dueDay}</p>
          </div>
        </div>
      ),
      searchValue: (c) => c.contractNumber,
    },
    {
      key: 'tenants',
      header: 'Tenants',
      render: (c) => {
        const t = c.tenantIds.map((id) => tenantById[id]).filter(Boolean)
        return (
          <div className="flex items-center gap-2">
            <AvatarStack
              items={t.map((x) => ({ firstName: x.firstName, lastName: x.lastName }))}
              max={2}
              size="sm"
            />
            <span className="truncate text-ink-2">
              {t.map((x) => `${x.firstName} ${x.lastName}`).join(', ')}
            </span>
          </div>
        )
      },
      searchValue: (c) => c.tenantIds.map((id) => `${tenantById[id]?.firstName || ''} ${tenantById[id]?.lastName || ''}`).join(' '),
      hideOnMobile: true,
    },
    {
      key: 'property',
      header: 'Property',
      render: (c) => (
        <div className="text-ink-2">
          <p className="truncate">{houseById[c.houseId]?.name || '—'}</p>
          <p className="text-xs text-ink-3">Room {roomById[c.roomId]?.roomNumber || '—'}</p>
        </div>
      ),
      searchValue: (c) => `${houseById[c.houseId]?.name || ''} ${roomById[c.roomId]?.roomNumber || ''}`,
      hideOnMobile: true,
    },
    {
      key: 'endDate',
      header: 'End date',
      sortable: true,
      render: (c) => (
        <div className="text-ink-2">
          <p>{formatDate(c.endDate)}</p>
          <p className="text-xs text-ink-3">{formatDate(c.startDate)}</p>
        </div>
      ),
      hideOnMobile: true,
    },
    {
      key: 'monthlyRent',
      header: 'Monthly rent',
      sortable: true,
      align: 'right',
      render: (c) => <span className="tabular font-medium text-ink">{formatCurrency(c.monthlyRent)}</span>,
    },
    { key: 'status', header: 'Status', render: (c) => <StatusBadge status={c.status} /> },
  ]

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Contracts"
        description="Rental agreements between tenants and properties"
        icon={FileText}
        actions={
          <Button variant="primary" leftIcon={Plus} onClick={() => navigate('/rentals/contracts/new')}>
            New contract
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
        searchPlaceholder="Search contracts…"
        filters={[
          {
            key: 'status',
            label: 'All statuses',
            type: 'status',
            options: CONTRACT_STATUSES.map((s) => ({ value: s, label: s })),
          },
        ]}
        onRowClick={(c) => navigate(`/rentals/contracts/${c.id}`)}
        rowActions={(c) => (
          <RowActions
            onView={() => navigate(`/rentals/contracts/${c.id}`)}
            onEdit={() => navigate(`/rentals/contracts/${c.id}/edit`)}
            onDelete={() => setDeleteTarget(c)}
          />
        )}
        emptyState={{
          icon: FileText,
          title: 'No contracts yet',
          description: 'Create your first rental contract to start billing.',
          actionLabel: 'New contract',
          onAction: () => navigate('/rentals/contracts/new'),
        }}
      />
      <ConfirmDialog
        open={deleteTarget != null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete contract"
        message={`Delete ${deleteTarget?.contractNumber}? This also removes its invoices and payments.`}
      />
    </div>
  )
}