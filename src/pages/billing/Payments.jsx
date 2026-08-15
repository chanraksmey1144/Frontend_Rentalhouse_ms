import { useNavigate } from 'react-router-dom'
import { CreditCard, Plus } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { PageHeader } from '../../components/layout/PageHeader'
import { DataTable } from '../../components/data/DataTable'
import { RowActions } from '../../components/data/RowActions'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Avatar } from '../../components/ui/Avatar'
import { formatDate, formatCurrency, getPaymentMethodLabel } from '../../lib/format'
import { PAYMENT_STATUSES } from '../../lib/status'

export default function Payments() {
  const navigate = useNavigate()
  const { data, loading, error, reload } = useAsyncData(() => api.list('payments'))
  const { data: tenants } = useAsyncData(() => api.list('tenants'))
  const { data: invoices } = useAsyncData(() => api.list('invoices'))

  const tenantById = Object.fromEntries((tenants || []).map((t) => [t.id, t]))
  const invoiceById = Object.fromEntries((invoices || []).map((i) => [i.id, i]))

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Payments"
        description="All rent and deposit payments received"
        icon={CreditCard}
        actions={
          <Button variant="primary" leftIcon={Plus} onClick={() => navigate('/billing/payments/new')}>
            Record payment
          </Button>
        }
      />
      <DataTable
        columns={[
          {
            key: 'paymentNumber',
            header: 'Payment',
            sortable: true,
            render: (p) => (
              <div>
                <p className="font-medium text-ink">{p.paymentNumber}</p>
                <p className="text-xs text-ink-3">{p.referenceNumber || '—'}</p>
              </div>
            ),
            searchValue: (p) => `${p.paymentNumber} ${p.referenceNumber || ''}`,
          },
          {
            key: 'tenantId',
            header: 'Tenant',
            sortable: true,
            render: (p) => {
              const t = tenantById[p.tenantId]
              return (
                <div className="flex items-center gap-2.5">
                  <Avatar firstName={t?.firstName} lastName={t?.lastName} size="sm" />
                  <span className="truncate text-ink-2">{t ? `${t.firstName} ${t.lastName}` : '—'}</span>
                </div>
              )
            },
            sortValue: (p) => {
              const t = tenantById[p.tenantId]
              return t ? `${t.firstName} ${t.lastName}` : ''
            },
            searchValue: (p) => {
              const t = tenantById[p.tenantId]
              return t ? `${t.firstName} ${t.lastName}` : ''
            },
          },
          {
            key: 'invoiceId',
            header: 'Invoice',
            render: (p) => <span className="text-ink-2">{invoiceById[p.invoiceId]?.invoiceNumber || '—'}</span>,
            searchValue: (p) => invoiceById[p.invoiceId]?.invoiceNumber || '',
            hideOnMobile: true,
          },
          { key: 'paymentMethod', header: 'Method', render: (p) => <span className="text-ink-2">{getPaymentMethodLabel(p.paymentMethod)}</span>, hideOnMobile: true },
          { key: 'paidDate', header: 'Paid date', sortable: true, render: (p) => <span className="text-ink-2">{formatDate(p.paidDate)}</span> },
          {
            key: 'amount',
            header: 'Amount',
            sortable: true,
            align: 'right',
            render: (p) => <span className="tabular font-medium text-ink">{formatCurrency(p.amount)}</span>,
          },
          { key: 'status', header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
        ]}
        data={data || []}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search payments…"
        filters={[
          {
            key: 'status',
            label: 'All statuses',
            type: 'status',
            options: PAYMENT_STATUSES.map((s) => ({ value: s, label: s })),
          },
        ]}
        onRowClick={(p) => navigate(`/billing/payments/${p.id}`)}
        rowActions={(p) => (
          <RowActions
            onView={() => navigate(`/billing/payments/${p.id}`)}
            onEdit={() => navigate(`/billing/payments/${p.id}/edit`)}
          />
        )}
        emptyState={{
          icon: CreditCard,
          title: 'No payments yet',
          description: 'Record payments against invoices to track collections.',
          actionLabel: 'Record payment',
          onAction: () => navigate('/billing/payments/new'),
        }}
      />
    </div>
  )
}