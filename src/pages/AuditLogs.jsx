import { ScrollText } from 'lucide-react'
import { api } from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import { PageHeader } from '../components/layout/PageHeader'
import { DataTable } from '../components/data/DataTable'
import { Badge } from '../components/ui/Badge'
import { Avatar } from '../components/ui/Avatar'
import { formatDateTime } from '../lib/format'

const actionTone = {
  CREATE: 'success',
  UPDATE: 'info',
  DELETE: 'danger',
  LOGIN: 'neutral',
  LOGOUT: 'neutral',
}

export default function AuditLogs() {
  const { data, loading, error, reload } = useAsyncData(() => api.list('auditLogs'))
  const { data: users } = useAsyncData(() => api.list('users'))
  const userById = Object.fromEntries((users || []).map((u) => [u.id, u]))

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Audit logs"
        description="A trail of changes made across the system"
        icon={ScrollText}
      />
      <DataTable
        columns={[
          {
            key: 'user',
            header: 'User',
            sortable: true,
            render: (l) => {
              const u = userById[l.userId]
              return (
                <div className="flex items-center gap-2.5">
                  <Avatar firstName={u?.firstName || l.userId} lastName={u?.lastName || ''} size="sm" />
                  <span className="font-medium text-ink">{u ? `${u.firstName} ${u.lastName}` : l.userId}</span>
                </div>
              )
            },
            sortValue: (l) => {
              const u = userById[l.userId]
              return u ? `${u.firstName} ${u.lastName}` : l.userId
            },
            searchValue: (l) => {
              const u = userById[l.userId]
              return u ? `${u.firstName} ${u.lastName}` : l.userId
            },
          },
          { key: 'action', header: 'Action', render: (l) => <Badge tone={actionTone[l.action] || 'neutral'}>{l.action}</Badge> },
          { key: 'entityType', header: 'Entity', sortable: true, render: (l) => <span className="text-ink-2 capitalize">{l.entityType?.replace(/([A-Z])/g, ' $1')}</span> },
          { key: 'entityId', header: 'Entity ID', render: (l) => <code className="rounded bg-soft px-1.5 py-0.5 text-xs text-ink-2">{l.entityId || '—'}</code> },
          { key: 'details', header: 'Details', render: (l) => <span className="text-ink-2">{l.details || '—'}</span>, hideOnMobile: true },
          { key: 'timestamp', header: 'Timestamp', sortable: true, render: (l) => <span className="text-ink-2">{formatDateTime(l.timestamp)}</span> },
        ]}
        data={(data || []).slice().sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search audit logs…"
        emptyState={{ icon: ScrollText, title: 'No audit logs', description: 'Changes made in the system will be logged here.' }}
      />
    </div>
  )
}