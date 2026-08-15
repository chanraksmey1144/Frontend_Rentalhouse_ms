import { useMemo } from 'react'
import { Wallet } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { PageHeader } from '../../components/layout/PageHeader'
import { DataTable } from '../../components/data/DataTable'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Badge } from '../../components/ui/Badge'
import { formatCurrency } from '../../lib/format'
import { PAYMENT_METHODS } from '../../lib/status'

const methodIcons = {
  cash: 'Cash',
  bank_transfer: 'Bank transfer',
  card: 'Card',
  mobile_money: 'Mobile money',
  cheque: 'Cheque',
}

export default function PaymentMethods() {
  const { data: payments, loading, error, reload } = useAsyncData(() => api.list('payments'))

  const rows = useMemo(
    () =>
      PAYMENT_METHODS.map((m, index) => {
        const usage = (payments || []).filter((p) => p.paymentMethod === m.value)
        const collected = usage.filter((p) => p.status === 'Paid').reduce((s, p) => s + p.amount, 0)
        return {
          id: m.value,
          code: String(index + 1).padStart(3, '0'),
          name: m.label,
          status: 'Enabled',
          usageCount: usage.length,
          collected,
        }
      }),
    [payments],
  )

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Payment methods"
        description="Methods available for recording payments"
        icon={Wallet}
      />
      <DataTable
        columns={[
          {
            key: 'name',
            header: 'Method',
            sortable: true,
            render: (r) => (
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-soft text-ink-2">
                  <Wallet className="size-4.5" aria-hidden="true" />
                </span>
                <span className="font-medium text-ink">{r.name}</span>
              </div>
            ),
            searchValue: (r) => r.name,
          },
          { key: 'code', header: 'Code', sortable: true, render: (r) => <Badge tone="neutral">{methodIcons[r.id] || r.id}</Badge> },
          { key: 'usageCount', header: 'Usage', align: 'right', sortable: true, render: (r) => <span className="text-ink-2 tabular">{r.usageCount} payments</span> },
          { key: 'collected', header: 'Collected', align: 'right', sortable: true, render: (r) => <span className="tabular font-medium text-ink">{formatCurrency(r.collected)}</span> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
        data={rows}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search methods…"
        emptyState={{ icon: Wallet, title: 'No payment methods', description: 'Configure the payment methods tenants can use.' }}
      />
    </div>
  )
}