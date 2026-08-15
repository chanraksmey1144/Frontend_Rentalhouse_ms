import { useNavigate } from 'react-router-dom'
import { PiggyBank } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { PageHeader } from '../../components/layout/PageHeader'
import { DataTable } from '../../components/data/DataTable'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { formatDate, formatCurrency } from '../../lib/format'

export default function Deposits() {
  const navigate = useNavigate()
  const { data, loading, error, reload } = useAsyncData(() => api.list('deposits'))
  const { data: contracts } = useAsyncData(() => api.list('contracts'))
  const { data: tenants } = useAsyncData(() => api.list('tenants'))

  const tenantOf = (contractId) => {
    const c = (contracts || []).find((x) => x.id === contractId)
    const primaryId = c?.primaryTenantId
    const t = (tenants || []).find((x) => x.id === primaryId)
    return t ? `${t.firstName} ${t.lastName}` : '—'
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Deposits"
        description="Security deposits collected and refunded"
        icon={PiggyBank}
      />
      <DataTable
        columns={[
          { key: 'contractId', header: 'Contract', sortable: true, render: (d) => <span className="text-ink-2">{contracts?.find((c) => c.id === d.contractId)?.contractNumber || '—'}</span>, sortValue: (d) => contracts?.find((c) => c.id === d.contractId)?.contractNumber || '' },
          { key: 'tenant', header: 'Tenant', render: (d) => <span className="font-medium text-ink">{tenantOf(d.contractId)}</span>, searchValue: (d) => tenantOf(d.contractId), hideOnMobile: true },
          { key: 'depositType', header: 'Type', sortable: true },
          { key: 'amount', header: 'Amount', align: 'right', sortable: true, render: (d) => <span className="tabular font-medium text-ink">{formatCurrency(d.amount)}</span> },
          { key: 'paidDate', header: 'Paid date', sortable: true, render: (d) => <span className="text-ink-2">{formatDate(d.paidDate)}</span> },
          { key: 'refundedDate', header: 'Refunded', render: (d) => <span className="text-ink-2">{d.refundedDate ? formatDate(d.refundedDate) : '—'}</span>, hideOnMobile: true },
          { key: 'status', header: 'Status', render: (d) => <StatusBadge status={d.status} /> },
        ]}
        data={data || []}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search deposits…"
        onRowClick={(d) => navigate(`/rentals/contracts/${d.contractId}`)}
        emptyState={{ icon: PiggyBank, title: 'No deposits', description: 'Security deposits will appear here once recorded on contracts.' }}
      />
    </div>
  )
}