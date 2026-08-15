import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, Plus } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/layout/PageHeader'
import { DataTable } from '../../components/data/DataTable'
import { RowActions } from '../../components/data/RowActions'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Avatar } from '../../components/ui/Avatar'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { formatPhone, formatAge } from '../../lib/format'

export default function Tenants() {
  const navigate = useNavigate()
  const { showToast } = useApp()
  const { data, loading, error, reload } = useAsyncData(() => api.list('tenants'))
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.remove('tenants', deleteTarget.id)
      showToast({ title: 'Tenant deleted', message: `${deleteTarget.firstName} ${deleteTarget.lastName} was removed.`, tone: 'success' })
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
      header: 'Tenant',
      sortable: true,
      render: (t) => (
        <div className="flex items-center gap-3">
          <Avatar firstName={t.firstName} lastName={t.lastName} size="md" />
          <div className="min-w-0">
            <p className="truncate font-medium text-ink">{t.firstName} {t.lastName}</p>
            <p className="truncate text-xs text-ink-3">{t.tenantCode}</p>
          </div>
        </div>
      ),
      sortValue: (t) => `${t.firstName} ${t.lastName}`,
      searchValue: (t) => `${t.firstName} ${t.lastName} ${t.tenantCode} ${t.email} ${t.phone}`,
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (t) => (
        <div className="text-ink-2">
          <p className="text-xs">{formatPhone(t.phone)}</p>
          <p className="truncate text-xs text-ink-3">{t.email}</p>
        </div>
      ),
      searchValue: () => null,
      hideOnMobile: true,
    },
    { key: 'gender', header: 'Gender', sortable: true, hideable: true, hideLabel: 'Gender', hideOnMobile: true },
    {
      key: 'age',
      header: 'Age',
      sortable: true,
      align: 'right',
      render: (t) => <span className="text-ink-2 tabular">{formatAge(t.dateOfBirth)}</span>,
      sortValue: (t) => new Date(t.dateOfBirth).getTime(),
      hideOnMobile: true,
    },
    { key: 'status', header: 'Status', render: (t) => <StatusBadge status={t.status} /> },
  ]

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Tenants"
        description="People renting rooms across your properties"
        icon={Users}
        actions={
          <Button variant="primary" leftIcon={Plus} onClick={() => navigate('/tenants/new')}>
            Add tenant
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
        searchPlaceholder="Search tenants…"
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
        onRowClick={(t) => navigate(`/tenants/${t.id}`)}
        rowActions={(t) => (
          <RowActions
            onView={() => navigate(`/tenants/${t.id}`)}
            onEdit={() => navigate(`/tenants/${t.id}/edit`)}
            onDelete={() => setDeleteTarget(t)}
          />
        )}
        emptyState={{
          icon: Users,
          title: 'No tenants yet',
          description: 'Add tenants before creating rental contracts.',
          actionLabel: 'Add tenant',
          onAction: () => navigate('/tenants/new'),
        }}
      />
      <ConfirmDialog
        open={deleteTarget != null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete tenant"
        message={`Delete ${deleteTarget?.firstName} ${deleteTarget?.lastName}? Their contracts and documents will remain in the archive.`}
      />
    </div>
  )
}