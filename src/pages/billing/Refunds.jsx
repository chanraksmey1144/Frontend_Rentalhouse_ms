import { useNavigate } from 'react-router-dom'
import { RotateCcw } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { PageHeader } from '../../components/layout/PageHeader'
import { DataTable } from '../../components/data/DataTable'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { formatDate, formatCurrency } from '../../lib/format'

export default function Refunds() {
  const navigate = useNavigate()
  const { data, loading, error, reload } = useAsyncData(() => api.list('refunds'))
  const { data: payments } = useAsyncData(() => api.list('payments'))
  const paymentById = Object.fromEntries((payments || []).map((p) => [p.id, p]))

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Refunds"
        description="Money returned to tenants and payers"
        icon={RotateCcw}
      />
      <DataTable
        columns={[
          { key: 'referenceNumber', header: 'Refund', sortable: true, render: (r) => <span className="font-medium text-ink">{r.referenceNumber || r.id}</span> },
          { key: 'paymentId', header: 'Original payment', render: (r) => <span className="text-ink-2">{paymentById[r.paymentId]?.paymentNumber || '—'}</span>, searchValue: (r) => paymentById[r.paymentId]?.paymentNumber || '', hideOnMobile: true },
          { key: 'reason', header: 'Reason', render: (r) => <span className="text-ink-2">{r.reason}</span> },
          { key: 'amount', header: 'Amount', align: 'right', sortable: true, render: (r) => <span className="tabular font-medium text-ink">{formatCurrency(r.amount)}</span> },
          { key: 'refundedDate', header: 'Refunded', sortable: true, render: (r) => <span className="text-ink-2">{formatDate(r.refundedDate)}</span> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
        data={data || []}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search refunds…"
        onRowClick={(r) => navigate(`/billing/payments/${r.paymentId}`)}
        emptyState={{ icon: RotateCcw, title: 'No refunds', description: 'Refunds issued from payments will appear here.' }}
      />
    </div>
  )
}