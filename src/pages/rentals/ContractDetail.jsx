import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  FileText,
  Pencil,
  RefreshCw,
  UserPlus,
  PiggyBank,
  Receipt,
  Printer,
  Star,
  Home,
  Banknote,
} from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useApp } from '../../context/AppContext'
import { useForm } from '../../hooks/useForm'
import { PageHeader } from '../../components/layout/PageHeader'
import { Panel } from '../../components/ui/Panel'
import { Tabs, TabPanel } from '../../components/ui/Tabs'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Avatar } from '../../components/ui/Avatar'
import { DataTable } from '../../components/data/DataTable'
import { Modal } from '../../components/ui/Modal'
import { FormField } from '../../components/ui/FormField'
import { CurrencyInput } from '../../components/ui/CurrencyInput'
import { DateInput } from '../../components/ui/DateInput'
import { TextInput } from '../../components/ui/TextInput'
import { SearchableSelect } from '../../components/ui/SearchableSelect'
import { ErrorState } from '../../components/ui/ErrorState'
import { Skeleton } from '../../components/ui/Skeleton'
import { formatDate, formatCurrency, daysFromToday } from '../../lib/format'

export default function ContractDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useApp()
  const [tab, setTab] = useState(0)
  const [renewOpen, setRenewOpen] = useState(false)
  const [depositOpen, setDepositOpen] = useState(false)
  const [invoiceOpen, setInvoiceOpen] = useState(false)
  const [tenantOpen, setTenantOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const { data: contract, loading, error, reload } = useAsyncData(() => api.get('contracts', id), [id])
  const { data: houses } = useAsyncData(() => api.list('houses'))
  const { data: rooms } = useAsyncData(() => api.list('rooms'))
  const { data: tenants } = useAsyncData(() => api.list('tenants'))
  const { data: invoices, reload: reloadInvoices } = useAsyncData(() => api.list('invoices'))
  const { data: payments } = useAsyncData(() => api.list('payments'))
  const { data: renewals, reload: reloadRenewals } = useAsyncData(() => api.list('contractRenewals'))
  const { data: deposits, reload: reloadDeposits } = useAsyncData(() => api.list('deposits'))

  const house = (houses || []).find((h) => h.id === contract?.houseId)
  const room = (rooms || []).find((r) => r.id === contract?.roomId)
  const contractTenants = useMemo(
    () => contract?.tenantIds.map((tid) => (tenants || []).find((t) => t.id === tid)).filter(Boolean) || [],
    [contract, tenants],
  )
  const contractInvoices = useMemo(() => (invoices || []).filter((i) => i.contractId === id), [invoices, id])
  const contractPayments = useMemo(() => (payments || []).filter((p) => p.contractId === id), [payments, id])
  const contractRenewals = useMemo(() => (renewals || []).filter((r) => r.contractId === id), [renewals, id])
  const contractDeposits = useMemo(() => (deposits || []).filter((d) => d.contractId === id), [deposits, id])

  const totalPaid = contractPayments.filter((p) => p.status === 'Paid').reduce((s, p) => s + p.amount, 0)
  const totalInvoiced = contractInvoices.reduce((s, i) => s + i.total, 0)
  const daysLeft = contract ? daysFromToday(contract.endDate) : null

  const renewForm = useForm({ startDate: '', endDate: '', monthlyRent: null }, (v) => {
    const errs = {}
    if (!v.startDate) errs.startDate = 'Required'
    if (!v.endDate) errs.endDate = 'Required'
    if (v.endDate && v.startDate && v.endDate <= v.startDate) errs.endDate = 'End date must be after start date'
    if (v.monthlyRent == null || v.monthlyRent < 0) errs.monthlyRent = 'Enter a valid rent'
    return errs
  })

  const depositForm = useForm({ amount: null, depositType: 'Security Deposit', status: 'Paid', paidDate: new Date().toISOString().slice(0, 10), notes: '' }, (v) => {
    const errs = {}
    if (v.amount == null || v.amount <= 0) errs.amount = 'Amount must be greater than 0'
    return errs
  })

  const invoiceForm = useForm({ periodStart: '', periodEnd: '', dueDate: '', amount: null }, (v) => {
    const errs = {}
    if (!v.periodStart) errs.periodStart = 'Required'
    if (!v.periodEnd) errs.periodEnd = 'Required'
    if (v.periodEnd && v.periodStart && v.periodEnd < v.periodStart) errs.periodEnd = 'Period end must be after start'
    if (v.amount == null || v.amount < 0) errs.amount = 'Enter a valid amount'
    return errs
  })

  function openRenew() {
    renewForm.reset({
      startDate: contract?.endDate || '',
      endDate: '',
      monthlyRent: contract?.monthlyRent ?? null,
    })
    setRenewOpen(true)
  }

  function openDeposit() {
    depositForm.reset({
      amount: contract?.securityDeposit ?? null,
      depositType: 'Security Deposit',
      status: 'Paid',
      paidDate: new Date().toISOString().slice(0, 10),
      notes: '',
    })
    setDepositOpen(true)
  }

  function openInvoice() {
    const last = contractInvoices[0]
    invoiceForm.reset({
      periodStart: last?.billingPeriodEnd || contract?.startDate || '',
      periodEnd: '',
      dueDate: '',
      amount: contract?.monthlyRent ?? null,
    })
    setInvoiceOpen(true)
  }

  async function submitRenew(e) {
    e.preventDefault()
    if (!renewForm.validate()) return
    setSaving(true)
    try {
      await api.create('contractRenewals', {
        contractId: id,
        renewalNumber: `REN-${new Date().getFullYear()}-${String(contractRenewals.length + 1).padStart(4, '0')}`,
        startDate: renewForm.values.startDate,
        endDate: renewForm.values.endDate,
        monthlyRent: renewForm.values.monthlyRent,
        renewedAt: new Date().toISOString().slice(0, 10),
        status: 'Active',
        reason: 'Contract renewal',
      })
      await api.update('contracts', id, {
        startDate: renewForm.values.startDate,
        endDate: renewForm.values.endDate,
        monthlyRent: Number(renewForm.values.monthlyRent),
        status: 'Active',
      })
      showToast({ title: 'Contract renewed', message: 'The contract has been renewed successfully.', tone: 'success' })
      setRenewOpen(false)
      reload()
      reloadRenewals()
    } catch (err) {
      showToast({ title: 'Renewal failed', message: err.message, tone: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  async function submitDeposit(e) {
    e.preventDefault()
    if (!depositForm.validate()) return
    setSaving(true)
    try {
      await api.create('deposits', { ...depositForm.values, contractId: id })
      showToast({ title: 'Deposit recorded', message: `${formatCurrency(depositForm.values.amount)} recorded.`, tone: 'success' })
      setDepositOpen(false)
      reloadDeposits()
    } catch (err) {
      showToast({ title: 'Save failed', message: err.message, tone: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  async function submitInvoice(e) {
    e.preventDefault()
    if (!invoiceForm.validate()) return
    setSaving(true)
    try {
      const created = await api.create('invoices', {
        contractId: id,
        houseId: contract.houseId,
        roomId: contract.roomId,
        billingPeriodStart: invoiceForm.values.periodStart,
        billingPeriodEnd: invoiceForm.values.periodEnd,
        issuedDate: new Date().toISOString().slice(0, 10),
        dueDate: invoiceForm.values.dueDate,
        subtotal: invoiceForm.values.amount,
        discount: 0,
        lateFee: 0,
        total: invoiceForm.values.amount,
        status: 'Pending',
      })
      await api.create('invoiceItems', {
        invoiceId: created.id,
        description: `Monthly rent — ${invoiceForm.values.periodStart} to ${invoiceForm.values.periodEnd}`,
        quantity: 1,
        unitPrice: invoiceForm.values.amount,
        amount: invoiceForm.values.amount,
      })
      showToast({ title: 'Invoice generated', message: `${created.invoiceNumber} was issued.`, tone: 'success' })
      setInvoiceOpen(false)
      reloadInvoices()
    } catch (err) {
      showToast({ title: 'Generation failed', message: err.message, tone: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  async function addTenantToContract(tenantId) {
    if (!tenantId || contract?.tenantIds.includes(tenantId)) return
    setSaving(true)
    try {
      await api.update('contracts', id, { tenantIds: [...contract.tenantIds, tenantId] })
      showToast({ title: 'Tenant added', message: 'Tenant added to this contract.', tone: 'success' })
      setTenantOpen(false)
      reload()
    } catch (err) {
      showToast({ title: 'Failed', message: err.message, tone: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  if (error) {
    return <ErrorState type="notfound" title="Contract not found" description={error.message} onRetry={() => navigate('/rentals/contracts')} />
  }

  if (loading || !contract) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  const tenantOptions = (tenants || [])
    .filter((t) => !contract.tenantIds.includes(t.id))
    .map((t) => ({ id: t.id, name: `${t.firstName} ${t.lastName} (${t.tenantCode})` }))

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={contract.contractNumber}
        description={`Rental agreement for ${room?.name || `Room ${room?.roomNumber}`}`}
        icon={FileText}
        actions={
          <>
            <Button variant="outline" leftIcon={Printer} onClick={() => window.print()}>
              Print
            </Button>
            <Button variant="outline" leftIcon={Pencil} onClick={() => navigate(`/rentals/contracts/${id}/edit`)}>
              Edit
            </Button>
            <Button variant="primary" leftIcon={RefreshCw} onClick={openRenew}>
              Renew contract
            </Button>
          </>
        }
      />

      <Panel className="!p-0">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4">
          <StatusBadge status={contract.status} />
          <div className="h-6 w-px bg-edge" aria-hidden="true" />
          <div className="flex items-center gap-2 text-sm text-ink-2">
            <Home className="size-4 text-ink-3" aria-hidden="true" />
            {house?.name} · Room {room?.roomNumber}
          </div>
          <div className="h-6 w-px bg-edge" aria-hidden="true" />
          <Badge tone="neutral">Rent due on day {contract.dueDay}</Badge>
          <div className="h-6 w-px bg-edge" aria-hidden="true" />
          <span className={`text-sm font-medium ${daysLeft != null && daysLeft < 90 ? 'text-warning-600 dark:text-warning-400' : 'text-ink-2'}`}>
            {daysLeft != null ? `${daysLeft} days remaining` : 'Ended'}
          </span>
        </div>
      </Panel>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Panel title="Monthly rent" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink tabular">{formatCurrency(contract.monthlyRent)}</p>
        </Panel>
        <Panel title="Security deposit" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink tabular">{formatCurrency(contract.securityDeposit)}</p>
        </Panel>
        <Panel title="Total invoiced" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink tabular">{formatCurrency(totalInvoiced)}</p>
        </Panel>
        <Panel title="Total collected" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-success-600 tabular dark:text-success-400">{formatCurrency(totalPaid)}</p>
        </Panel>
      </div>

      <Tabs
        tabs={[
          { label: 'Overview' },
          { label: 'Tenants', count: contractTenants.length },
          { label: 'Invoices', count: contractInvoices.length },
          { label: 'Payments', count: contractPayments.length },
          { label: 'Renewals', count: contractRenewals.length },
          { label: 'Deposits', count: contractDeposits.length },
        ]}
        active={tab}
        onChange={setTab}
      />

      <TabPanel id={0} active={tab === 0}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Panel title="Rental terms">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <InfoItem label="Start date" value={formatDate(contract.startDate)} />
              <InfoItem label="End date" value={formatDate(contract.endDate)} />
              <InfoItem label="Monthly rent" value={formatCurrency(contract.monthlyRent)} />
              <InfoItem label="Security deposit" value={formatCurrency(contract.securityDeposit)} />
              <InfoItem label="Due day" value={`Day ${contract.dueDay}`} />
              <InfoItem label="Status" value={<StatusBadge status={contract.status} size="sm" />} />
            </dl>
            {contract.notes && (
              <div className="mt-4 border-t border-edge pt-3">
                <p className="text-xs font-medium uppercase tracking-wide text-ink-3">Notes</p>
                <p className="mt-1 text-sm text-ink-2">{contract.notes}</p>
              </div>
            )}
          </Panel>
          <Panel title="Property">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <InfoItem label="House" value={house?.name || '—'} />
              <InfoItem label="Room" value={room ? `${room.roomNumber} — ${room.name}` : '—'} />
              <InfoItem label="Room type" value={room?.roomTypeId || '—'} />
              <InfoItem label="House status" value={<StatusBadge status={house?.status} size="sm" />} />
            </dl>
            <div className="mt-4 border-t border-edge pt-3">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-3">Primary tenant</p>
              {contractTenants.find((t) => t.id === contract.primaryTenantId) ? (
                <TenantRow t={contractTenants.find((t) => t.id === contract.primaryTenantId)} />
              ) : (
                <p className="text-sm text-ink-3">Not set</p>
              )}
            </div>
          </Panel>
        </div>
      </TabPanel>

      <TabPanel id={1} active={tab === 1}>
        <Panel
          title="Contract tenants"
          description="All tenants bound by this agreement"
          noPadding
          actions={
            <Button variant="outline" size="sm" leftIcon={UserPlus} onClick={() => setTenantOpen(true)} disabled={tenantOptions.length === 0}>
              Add tenant
            </Button>
          }
        >
          <ul className="divide-y divide-edge">
            {contractTenants.map((t) => (
              <li key={t.id} className="flex items-center gap-3 px-4 py-3">
                <Avatar firstName={t.firstName} lastName={t.lastName} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-sm font-medium text-ink">
                    {t.firstName} {t.lastName}
                    {contract.primaryTenantId === t.id && (
                      <span className="inline-flex items-center gap-1 text-xs text-warning-600 dark:text-warning-400">
                        <Star className="size-3 fill-current" aria-hidden="true" /> Primary
                      </span>
                    )}
                  </p>
                  <p className="truncate text-xs text-ink-3">{t.email}</p>
                </div>
                <span className="hidden text-xs text-ink-3 sm:block">{t.tenantCode}</span>
                <Button variant="ghost" size="sm" onClick={() => navigate(`/tenants/${t.id}`)}>
                  View profile
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
      </TabPanel>

      <TabPanel id={2} active={tab === 2}>
        <DataTable
          columns={[
            { key: 'invoiceNumber', header: 'Invoice', sortable: true, render: (i) => <span className="font-medium text-ink">{i.invoiceNumber}</span> },
            { key: 'billingPeriodStart', header: 'Period', render: (i) => <span className="text-ink-2">{formatDate(i.billingPeriodStart)} – {formatDate(i.billingPeriodEnd)}</span>, hideOnMobile: true },
            { key: 'dueDate', header: 'Due date', sortable: true, render: (i) => <span className="text-ink-2">{formatDate(i.dueDate)}</span> },
            { key: 'total', header: 'Total', align: 'right', sortable: true, render: (i) => <span className="tabular font-medium text-ink">{formatCurrency(i.total)}</span> },
            { key: 'status', header: 'Status', render: (i) => <StatusBadge status={i.status} /> },
          ]}
          data={contractInvoices}
          onRowClick={(i) => navigate(`/billing/invoices/${i.id}`)}
          headerActions={
            <Button variant="outline" size="sm" leftIcon={Receipt} onClick={openInvoice}>
              Generate invoice
            </Button>
          }
          emptyState={{ icon: Receipt, title: 'No invoices', description: 'Generate an invoice for this contract.', actionLabel: 'Generate invoice', onAction: openInvoice }}
        />
      </TabPanel>

      <TabPanel id={3} active={tab === 3}>
        <DataTable
          columns={[
            { key: 'paymentNumber', header: 'Payment', sortable: true, render: (p) => <span className="font-medium text-ink">{p.paymentNumber}</span> },
            { key: 'invoiceId', header: 'Invoice', render: (p) => <span className="text-ink-2">{p.invoiceId ? p.invoiceId.replace('invoice_', 'INV-') : '—'}</span>, hideOnMobile: true },
            { key: 'paidDate', header: 'Paid date', sortable: true, render: (p) => <span className="text-ink-2">{formatDate(p.paidDate)}</span> },
            { key: 'amount', header: 'Amount', align: 'right', sortable: true, render: (p) => <span className="tabular font-medium text-ink">{formatCurrency(p.amount)}</span> },
            { key: 'status', header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
          ]}
          data={contractPayments}
          onRowClick={(p) => navigate(`/billing/payments/${p.id}`)}
          emptyState={{ icon: Banknote, title: 'No payments', description: 'Payments for this contract will appear here.' }}
        />
      </TabPanel>

      <TabPanel id={4} active={tab === 4}>
        <DataTable
          columns={[
            { key: 'renewalNumber', header: 'Renewal', sortable: true, render: (r) => <span className="font-medium text-ink">{r.renewalNumber}</span> },
            { key: 'startDate', header: 'Start', sortable: true, render: (r) => <span className="text-ink-2">{formatDate(r.startDate)}</span> },
            { key: 'endDate', header: 'End', sortable: true, render: (r) => <span className="text-ink-2">{formatDate(r.endDate)}</span> },
            { key: 'monthlyRent', header: 'Rent', align: 'right', sortable: true, render: (r) => <span className="tabular">{formatCurrency(r.monthlyRent)}</span> },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
          data={contractRenewals}
          emptyState={{ icon: RefreshCw, title: 'No renewals', description: 'Renewal history will appear here.', actionLabel: 'Renew contract', onAction: openRenew }}
        />
      </TabPanel>

      <TabPanel id={5} active={tab === 5}>
        <DataTable
          columns={[
            { key: 'depositType', header: 'Type', sortable: true, render: (d) => <span className="font-medium text-ink">{d.depositType}</span> },
            { key: 'amount', header: 'Amount', align: 'right', sortable: true, render: (d) => <span className="tabular font-medium text-ink">{formatCurrency(d.amount)}</span> },
            { key: 'paidDate', header: 'Paid date', sortable: true, render: (d) => <span className="text-ink-2">{formatDate(d.paidDate)}</span> },
            { key: 'refundedDate', header: 'Refunded', render: (d) => <span className="text-ink-2">{d.refundedDate ? formatDate(d.refundedDate) : '—'}</span>, hideOnMobile: true },
            { key: 'status', header: 'Status', render: (d) => <StatusBadge status={d.status} /> },
          ]}
          data={contractDeposits}
          headerActions={
            <Button variant="outline" size="sm" leftIcon={PiggyBank} onClick={openDeposit}>
              Record deposit
            </Button>
          }
          emptyState={{ icon: PiggyBank, title: 'No deposits', description: 'Record the security deposit for this contract.', actionLabel: 'Record deposit', onAction: openDeposit }}
        />
      </TabPanel>

      {/* Renew modal */}
      <Modal
        open={renewOpen}
        onClose={() => setRenewOpen(false)}
        title="Renew contract"
        description="Extend the agreement with updated dates and rent"
        footer={
          <>
            <Button variant="outline" onClick={() => setRenewOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={submitRenew} loading={saving} leftIcon={RefreshCw}>Renew</Button>
          </>
        }
      >
        <form onSubmit={submitRenew} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="New start date" required error={renewForm.errors.startDate}>
              <DateInput value={renewForm.values.startDate} onChange={(e) => renewForm.setValue('startDate', e.target.value)} error={renewForm.errors.startDate} />
            </FormField>
            <FormField label="New end date" required error={renewForm.errors.endDate}>
              <DateInput value={renewForm.values.endDate} onChange={(e) => renewForm.setValue('endDate', e.target.value)} error={renewForm.errors.endDate} />
            </FormField>
            <FormField label="Monthly rent" required error={renewForm.errors.monthlyRent}>
              <CurrencyInput value={renewForm.values.monthlyRent} onChange={(v) => renewForm.setValue('monthlyRent', v)} error={renewForm.errors.monthlyRent} />
            </FormField>
          </div>
        </form>
      </Modal>

      {/* Deposit modal */}
      <Modal
        open={depositOpen}
        onClose={() => setDepositOpen(false)}
        title="Record deposit"
        footer={
          <>
            <Button variant="outline" onClick={() => setDepositOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={submitDeposit} loading={saving} leftIcon={PiggyBank}>Record</Button>
          </>
        }
      >
        <form onSubmit={submitDeposit} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Amount" required error={depositForm.errors.amount}>
              <CurrencyInput value={depositForm.values.amount} onChange={(v) => depositForm.setValue('amount', v)} error={depositForm.errors.amount} />
            </FormField>
            <FormField label="Deposit type">
              <TextInput value={depositForm.values.depositType} onChange={(e) => depositForm.setValue('depositType', e.target.value)} />
            </FormField>
            <FormField label="Paid date">
              <DateInput value={depositForm.values.paidDate} onChange={(e) => depositForm.setValue('paidDate', e.target.value)} />
            </FormField>
          </div>
        </form>
      </Modal>

      {/* Invoice modal */}
      <Modal
        open={invoiceOpen}
        onClose={() => setInvoiceOpen(false)}
        title="Generate invoice"
        description="Create an invoice for this contract"
        footer={
          <>
            <Button variant="outline" onClick={() => setInvoiceOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={submitInvoice} loading={saving} leftIcon={Receipt}>Generate</Button>
          </>
        }
      >
        <form onSubmit={submitInvoice} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Billing period start" required error={invoiceForm.errors.periodStart}>
              <DateInput value={invoiceForm.values.periodStart} onChange={(e) => invoiceForm.setValue('periodStart', e.target.value)} error={invoiceForm.errors.periodStart} />
            </FormField>
            <FormField label="Billing period end" required error={invoiceForm.errors.periodEnd}>
              <DateInput value={invoiceForm.values.periodEnd} onChange={(e) => invoiceForm.setValue('periodEnd', e.target.value)} error={invoiceForm.errors.periodEnd} />
            </FormField>
            <FormField label="Due date">
              <DateInput value={invoiceForm.values.dueDate} onChange={(e) => invoiceForm.setValue('dueDate', e.target.value)} />
            </FormField>
            <FormField label="Amount" required error={invoiceForm.errors.amount}>
              <CurrencyInput value={invoiceForm.values.amount} onChange={(v) => invoiceForm.setValue('amount', v)} error={invoiceForm.errors.amount} />
            </FormField>
          </div>
        </form>
      </Modal>

      {/* Add tenant modal */}
      <Modal
        open={tenantOpen}
        onClose={() => setTenantOpen(false)}
        title="Add tenant to contract"
        description="Associate another tenant with this agreement"
        footer={
          <>
            <Button variant="outline" onClick={() => setTenantOpen(false)}>Cancel</Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <SearchableSelect
            value={null}
            onChange={(v) => addTenantToContract(v)}
            options={tenantOptions}
            getOptionValue={(o) => o.id}
            getOptionLabel={(o) => o.name}
            placeholder="Search tenants…"
            clearable={false}
          />
          <p className="text-xs text-ink-3">The added tenant will share this contract. You can set the primary tenant from the Tenants tab.</p>
        </div>
      </Modal>
    </div>
  )
}

function InfoItem({ label, value }) {
  return (
    <div>
      <dt className="text-xs text-ink-3">{label}</dt>
      <dd className="mt-0.5 font-medium text-ink">{value || '—'}</dd>
    </div>
  )
}

function TenantRow({ t }) {
  return (
    <div className="mt-2 flex items-center gap-3">
      <Avatar firstName={t.firstName} lastName={t.lastName} size="sm" />
      <div>
        <p className="text-sm font-medium text-ink">{t.firstName} {t.lastName}</p>
        <p className="text-xs text-ink-3">{t.email}</p>
      </div>
    </div>
  )
}