import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Receipt, Plus } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/layout/PageHeader'
import { DataTable } from '../../components/data/DataTable'
import { RowActions } from '../../components/data/RowActions'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Modal } from '../../components/ui/Modal'
import { FormField } from '../../components/ui/FormField'
import { SearchableSelect } from '../../components/ui/SearchableSelect'
import { DateInput } from '../../components/ui/DateInput'
import { CurrencyInput } from '../../components/ui/CurrencyInput'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { useForm } from '../../hooks/useForm'
import { formatDate, formatCurrency } from '../../lib/format'
import { INVOICE_STATUSES } from '../../lib/status'

export default function Invoices() {
  const navigate = useNavigate()
  const { showToast } = useApp()
  const { data, loading, error, reload } = useAsyncData(() => api.list('invoices'))
  const { data: contracts } = useAsyncData(() => api.list('contracts'))
  const { data: houses } = useAsyncData(() => api.list('houses'))
  const { data: rooms } = useAsyncData(() => api.list('rooms'))
  const { data: tenants } = useAsyncData(() => api.list('tenants'))
  const [createOpen, setCreateOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const contractById = Object.fromEntries((contracts || []).map((c) => [c.id, c]))
  const houseById = Object.fromEntries((houses || []).map((h) => [h.id, h]))
  const roomById = Object.fromEntries((rooms || []).map((r) => [r.id, r]))
  const tenantById = Object.fromEntries((tenants || []).map((t) => [t.id, t]))

  const createForm = useForm(
    { contractId: '', periodStart: '', periodEnd: '', dueDate: '', amount: null },
    (v) => {
      const errs = {}
      if (!v.contractId) errs.contractId = 'Select a contract'
      if (!v.periodStart) errs.periodStart = 'Required'
      if (!v.periodEnd) errs.periodEnd = 'Required'
      if (v.periodEnd && v.periodStart && v.periodEnd < v.periodStart) errs.periodEnd = 'End must be after start'
      if (v.amount == null || v.amount < 0) errs.amount = 'Enter a valid amount'
      return errs
    },
  )

  function openCreate() {
    createForm.reset({ contractId: '', periodStart: '', periodEnd: '', dueDate: '', amount: null })
    setCreateOpen(true)
  }

  async function submitCreate(e) {
    e.preventDefault()
    if (!createForm.validate()) return
    setSaving(true)
    try {
      const contract = contractById[createForm.values.contractId]
      const created = await api.create('invoices', {
        contractId: createForm.values.contractId,
        houseId: contract.houseId,
        roomId: contract.roomId,
        billingPeriodStart: createForm.values.periodStart,
        billingPeriodEnd: createForm.values.periodEnd,
        issuedDate: new Date().toISOString().slice(0, 10),
        dueDate: createForm.values.dueDate,
        subtotal: createForm.values.amount,
        discount: 0,
        lateFee: 0,
        total: createForm.values.amount,
        status: 'Pending',
      })
      await api.create('invoiceItems', {
        invoiceId: created.id,
        description: `Monthly rent — ${createForm.values.periodStart} to ${createForm.values.periodEnd}`,
        quantity: 1,
        unitPrice: createForm.values.amount,
        amount: createForm.values.amount,
      })
      showToast({ title: 'Invoice created', message: `${created.invoiceNumber} was issued.`, tone: 'success' })
      setCreateOpen(false)
      reload()
    } catch (err) {
      showToast({ title: 'Create failed', message: err.message, tone: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.remove('invoices', deleteTarget.id)
      showToast({ title: 'Invoice deleted', message: `${deleteTarget.invoiceNumber} was removed.`, tone: 'success' })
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
      key: 'invoiceNumber',
      header: 'Invoice',
      sortable: true,
      render: (i) => (
        <div>
          <p className="font-medium text-ink">{i.invoiceNumber}</p>
          <p className="text-xs text-ink-3">{contractById[i.contractId]?.contractNumber || '—'}</p>
        </div>
      ),
      searchValue: (i) => `${i.invoiceNumber} ${contractById[i.contractId]?.contractNumber || ''}`,
    },
    {
      key: 'property',
      header: 'Property',
      render: (i) => (
        <div className="text-ink-2">
          <p className="truncate">{houseById[i.houseId]?.name || '—'}</p>
          <p className="text-xs text-ink-3">Room {roomById[i.roomId]?.roomNumber || '—'}</p>
        </div>
      ),
      searchValue: (i) => `${houseById[i.houseId]?.name || ''} ${roomById[i.roomId]?.roomNumber || ''}`,
      hideOnMobile: true,
    },
    {
      key: 'billingPeriodStart',
      header: 'Period',
      sortable: true,
      render: (i) => <span className="text-ink-2">{formatDate(i.billingPeriodStart)} – {formatDate(i.billingPeriodEnd)}</span>,
      sortValue: (i) => i.billingPeriodEnd,
      hideOnMobile: true,
    },
    { key: 'dueDate', header: 'Due date', sortable: true, render: (i) => <span className="text-ink-2">{formatDate(i.dueDate)}</span> },
    {
      key: 'total',
      header: 'Total',
      sortable: true,
      align: 'right',
      render: (i) => <span className="tabular font-medium text-ink">{formatCurrency(i.total)}</span>,
    },
    { key: 'status', header: 'Status', render: (i) => <StatusBadge status={i.status} /> },
  ]

  const contractOptions = (contracts || [])
    .filter((c) => c.status === 'Active')
    .map((c) => ({
      id: c.id,
      name: `${c.contractNumber} · ${houseById[c.houseId]?.name || ''} · ${tenantById[c.primaryTenantId] ? `${tenantById[c.primaryTenantId].firstName} ${tenantById[c.primaryTenantId].lastName}` : ''}`,
    }))

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Invoices"
        description="Rent invoices issued to tenants"
        icon={Receipt}
        actions={
          <Button variant="primary" leftIcon={Plus} onClick={openCreate}>
            New invoice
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
        searchPlaceholder="Search invoices…"
        filters={[
          {
            key: 'status',
            label: 'All statuses',
            type: 'status',
            options: INVOICE_STATUSES.map((s) => ({ value: s, label: s })),
          },
        ]}
        onRowClick={(i) => navigate(`/billing/invoices/${i.id}`)}
        rowActions={(i) => (
          <RowActions
            onView={() => navigate(`/billing/invoices/${i.id}`)}
            extra={[
              { label: 'Record payment', icon: Plus, onClick: () => navigate(`/billing/payments/new?invoice=${i.id}`) },
            ]}
            onDelete={() => setDeleteTarget(i)}
          />
        )}
        emptyState={{
          icon: Receipt,
          title: 'No invoices yet',
          description: 'Generate invoices from active contracts.',
          actionLabel: 'New invoice',
          onAction: openCreate,
        }}
      />

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New invoice"
        description="Generate an invoice for an active contract"
        footer={
          <>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={submitCreate} loading={saving} leftIcon={Receipt}>Generate</Button>
          </>
        }
      >
        <form onSubmit={submitCreate} noValidate className="flex flex-col gap-4">
          <FormField label="Contract" required error={createForm.errors.contractId}>
            <SearchableSelect
              value={createForm.values.contractId}
              onChange={(v) => createForm.setValue('contractId', v)}
              options={contractOptions}
              getOptionValue={(o) => o.id}
              getOptionLabel={(o) => o.name}
              placeholder="Select active contract"
              error={createForm.errors.contractId}
            />
          </FormField>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Billing period start" required error={createForm.errors.periodStart}>
              <DateInput value={createForm.values.periodStart} onChange={(e) => createForm.setValue('periodStart', e.target.value)} error={createForm.errors.periodStart} />
            </FormField>
            <FormField label="Billing period end" required error={createForm.errors.periodEnd}>
              <DateInput value={createForm.values.periodEnd} onChange={(e) => createForm.setValue('periodEnd', e.target.value)} error={createForm.errors.periodEnd} />
            </FormField>
            <FormField label="Due date">
              <DateInput value={createForm.values.dueDate} onChange={(e) => createForm.setValue('dueDate', e.target.value)} />
            </FormField>
            <FormField label="Amount" required error={createForm.errors.amount}>
              <CurrencyInput value={createForm.values.amount} onChange={(v) => createForm.setValue('amount', v)} error={createForm.errors.amount} />
            </FormField>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget != null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete invoice"
        message={`Delete ${deleteTarget?.invoiceNumber}? Its payments will remain in the archive.`}
      />
    </div>
  )
}