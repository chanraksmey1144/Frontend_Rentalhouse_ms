import { useNavigate } from 'react-router-dom'
import { RefreshCw } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { PageHeader } from '../../components/layout/PageHeader'
import { DataTable } from '../../components/data/DataTable'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { formatDate, formatCurrency } from '../../lib/format'

export default function Renewals() {
  const navigate = useNavigate()
  const { data, loading, error, reload } = useAsyncData(() => api.list('contractRenewals'))
  const { data: contracts } = useAsyncData(() => api.list('contracts'))
  const contractById = Object.fromEntries((contracts || []).map((c) => [c.id, c]))

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Renewals"
        description="History of contract renewals across properties"
        icon={RefreshCw}
      />
      <DataTable
        columns={[
          { key: 'renewalNumber', header: 'Renewal', sortable: true, render: (r) => <span className="font-medium text-ink">{r.renewalNumber}</span> },
          { key: 'contractId', header: 'Contract', sortable: true, render: (r) => <span className="text-ink-2">{contractById[r.contractId]?.contractNumber || '—'}</span>, sortValue: (r) => contractById[r.contractId]?.contractNumber || '' },
          { key: 'startDate', header: 'Start', sortable: true, render: (r) => <span className="text-ink-2">{formatDate(r.startDate)}</span> },
          { key: 'endDate', header: 'End', sortable: true, render: (r) => <span className="text-ink-2">{formatDate(r.endDate)}</span> },
          { key: 'monthlyRent', header: 'Rent', align: 'right', sortable: true, render: (r) => <span className="tabular">{formatCurrency(r.monthlyRent)}</span> },
          { key: 'renewedAt', header: 'Renewed', sortable: true, render: (r) => <span className="text-ink-2">{formatDate(r.renewedAt)}</span>, hideOnMobile: true },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
        data={data || []}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search renewals…"
        onRowClick={(r) => navigate(`/rentals/contracts/${r.contractId}`)}
        emptyState={{ icon: RefreshCw, title: 'No renewals', description: 'Contract renewals will appear here when contracts are renewed.' }}
      />
    </div>
  )
}