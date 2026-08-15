import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Receipt, Printer, Plus, CheckCircle2, CreditCard, Building2, Home, User } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useApp } from '../../context/AppContext'
import { useForm } from '../../hooks/useForm'
import { PageHeader } from '../../components/layout/PageHeader'
import { Panel } from '../../components/ui/Panel'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { FormField } from '../../components/ui/FormField'
import { CurrencyInput } from '../../components/ui/CurrencyInput'
import { DateInput } from '../../components/ui/DateInput'
import { TextInput } from '../../components/ui/TextInput'
import { Select } from '../../components/ui/Select'
import { Avatar } from '../../components/ui/Avatar'
import { ErrorState } from '../../components/ui/ErrorState'
import { Skeleton } from '../../components/ui/Skeleton'
import { formatCurrency, formatDate } from '../../lib/format'
import { PAYMENT_METHODS } from '../../lib/status'

export default function InvoiceDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useApp()
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const { data: invoice, loading, error, reload } = useAsyncData(() => api.get('invoices', id), [id])
  const { data: contracts } = useAsyncData(() => api.list('contracts'))
  const { data: houses } = useAsyncData(() => api.list('houses'))
  const { data: rooms } = useAsyncData(() => api.list('rooms'))
  const { data: tenants } = useAsyncData(() => api.list('tenants'))
  const { data: items } = useAsyncData(() => api.list('invoiceItems'))
  const { data: payments, reload: reloadPayments } = useAsyncData(() => api.list('payments'))

  const contract = (contracts || []).find((c) => c.id === invoice?.contractId)
  const house = (houses || []).find((h) => h.id === invoice?.houseId)
  const room = (rooms || []).find((r) => r.id === invoice?.roomId)
  const primaryTenant = (tenants || []).find((t) => t.id === contract?.primaryTenantId)
  const invoiceItems = (items || []).filter((i) => i.invoiceId === id)
  const invoicePayments = (payments || []).filter((p) => p.invoiceId === id)
  const paidAmount = invoicePayments.filter((p) => p.status === 'Paid').reduce((s, p) => s + p.amount, 0)
  const balance = (invoice?.total ?? 0) - paidAmount

  const paymentForm = useForm(
    { amount: invoice?.total ?? null, paymentMethod: 'bank_transfer', paidDate: new Date().toISOString().slice(0, 10), referenceNumber: '', notes: '' },
    (v) => {
      const errs = {}
      if (v.amount == null || v.amount <= 0) errs.amount = 'Amount must be greater than 0'
      if (balance != null && v.amount > balance) errs.amount = 'Amount exceeds the remaining balance'
      return errs
    },
  )

  function openPayment() {
    paymentForm.reset({ amount: balance, paymentMethod: 'bank_transfer', paidDate: new Date().toISOString().slice(0, 10), referenceNumber: '', notes: '' })
    setPaymentOpen(true)
  }

  async function submitPayment(e) {
    e.preventDefault()
    if (!paymentForm.validate()) return
    setSaving(true)
    try {
      const created = await api.create('payments', {
        invoiceId: id,
        contractId: invoice.contractId,
        tenantId: contract?.primaryTenantId,
        amount: paymentForm.values.amount,
        paidDate: paymentForm.values.paidDate,
        paymentMethod: paymentForm.values.paymentMethod,
        status: paymentForm.values.amount >= balance ? 'Paid' : 'Partial',
        referenceNumber: paymentForm.values.referenceNumber || null,
        notes: paymentForm.values.notes || null,
      })
      await api.update('invoices', id, {
        status: paymentForm.values.amount >= balance ? 'Paid' : 'Partially Paid',
      })
      showToast({ title: 'Payment recorded', message: `${created.paymentNumber} of ${formatCurrency(paymentForm.values.amount)} recorded.`, tone: 'success' })
      setPaymentOpen(false)
      reload()
      reloadPayments()
    } catch (err) {
      showToast({ title: 'Payment failed', message: err.message, tone: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  if (error) {
    return <ErrorState type="notfound" title="Invoice not found" description={error.message} onRetry={() => navigate('/billing/invoices')} />
  }

  if (loading || !invoice) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={invoice.invoiceNumber}
        description={`Issued ${formatDate(invoice.issuedDate)} · due ${formatDate(invoice.dueDate)}`}
        icon={Receipt}
        actions={
          <>
            <Button variant="outline" leftIcon={Printer} onClick={() => window.print()}>
              Print
            </Button>
            <Button variant="primary" leftIcon={Plus} onClick={openPayment} disabled={balance <= 0}>
              Record payment
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Panel title="Total" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink tabular">{formatCurrency(invoice.total)}</p>
        </Panel>
        <Panel title="Paid" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-success-600 tabular dark:text-success-400">{formatCurrency(paidAmount)}</p>
        </Panel>
        <Panel title="Balance" noPadding>
          <p className={`px-4 pb-4 text-2xl font-semibold tabular ${balance > 0 ? 'text-warning-600 dark:text-warning-400' : 'text-ink'}`}>{formatCurrency(balance)}</p>
        </Panel>
        <Panel title="Status" noPadding>
          <div className="px-4 pb-4 pt-1.5"><StatusBadge status={invoice.status} /></div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Panel title="Invoice details" className="lg:col-span-2">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-3">
            <div>
              <dt className="flex items-center gap-1.5 text-xs text-ink-3"><Building2 className="size-3.5" aria-hidden="true" />House</dt>
              <dd className="font-medium text-ink">{house?.name || '—'}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-xs text-ink-3"><Home className="size-3.5" aria-hidden="true" />Room</dt>
              <dd className="font-medium text-ink">{room ? `${room.roomNumber} — ${room.name}` : '—'}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-xs text-ink-3"><User className="size-3.5" aria-hidden="true" />Tenant</dt>
              <dd className="font-medium text-ink">{primaryTenant ? `${primaryTenant.firstName} ${primaryTenant.lastName}` : '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-3">Billing period</dt>
              <dd className="font-medium text-ink">{formatDate(invoice.billingPeriodStart)} – {formatDate(invoice.billingPeriodEnd)}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-3">Contract</dt>
              <dd className="font-medium text-ink">{contract?.contractNumber || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-3">Due date</dt>
              <dd className="font-medium text-ink">{formatDate(invoice.dueDate)}</dd>
            </div>
          </dl>
        </Panel>

        <Panel title="Tenant" noPadding>
          {primaryTenant ? (
            <div className="flex items-center gap-3 px-4 py-4">
              <Avatar firstName={primaryTenant.firstName} lastName={primaryTenant.lastName} size="lg" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">{primaryTenant.firstName} {primaryTenant.lastName}</p>
                <p className="truncate text-xs text-ink-3">{primaryTenant.email}</p>
                <p className="mt-0.5 text-xs text-ink-3">{primaryTenant.tenantCode}</p>
              </div>
            </div>
          ) : (
            <p className="px-4 py-6 text-center text-sm text-ink-3">No tenant linked</p>
          )}
        </Panel>
      </div>

      <Panel title="Invoice items" noPadding>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-edge bg-subtle">
              <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-ink-3">Description</th>
              <th className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wide text-ink-3">Qty</th>
              <th className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wide text-ink-3">Unit price</th>
              <th className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wide text-ink-3">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoiceItems.map((item) => (
              <tr key={item.id} className="border-b border-edge/70 last:border-0">
                <td className="px-4 py-2.5 text-ink-2">{item.description}</td>
                <td className="px-4 py-2.5 text-right text-ink-2 tabular">{item.quantity}</td>
                <td className="px-4 py-2.5 text-right text-ink-2 tabular">{formatCurrency(item.unitPrice)}</td>
                <td className="px-4 py-2.5 text-right font-medium text-ink tabular">{formatCurrency(item.amount)}</td>
              </tr>
            ))}
            {invoiceItems.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-sm text-ink-3">No line items</td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className="border-t border-edge">
              <td colSpan={3} className="px-4 py-2.5 text-right text-sm text-ink-3">Subtotal</td>
              <td className="px-4 py-2.5 text-right text-sm font-medium text-ink tabular">{formatCurrency(invoice.subtotal)}</td>
            </tr>
            {invoice.discount > 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-2.5 text-right text-sm text-ink-3">Discount</td>
                <td className="px-4 py-2.5 text-right text-sm text-success-600 tabular">−{formatCurrency(invoice.discount)}</td>
              </tr>
            )}
            {invoice.lateFee > 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-2.5 text-right text-sm text-ink-3">Late fee</td>
                <td className="px-4 py-2.5 text-right text-sm text-danger-600 tabular">+{formatCurrency(invoice.lateFee)}</td>
              </tr>
            )}
            <tr>
              <td colSpan={3} className="px-4 py-2.5 text-right text-sm font-semibold text-ink">Total due</td>
              <td className="px-4 py-2.5 text-right text-sm font-semibold text-ink tabular">{formatCurrency(invoice.total)}</td>
            </tr>
          </tfoot>
        </table>
      </Panel>

      <Panel
        title="Payments"
        description="Payments applied to this invoice"
        noPadding
        actions={
          <Button variant="outline" size="sm" leftIcon={Plus} onClick={openPayment} disabled={balance <= 0}>
            Record payment
          </Button>
        }
      >
        <ul className="divide-y divide-edge">
          {invoicePayments.map((p) => (
            <li key={p.id} className="flex items-center gap-3 px-4 py-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-300">
                <CheckCircle2 className="size-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-ink">{p.paymentNumber}</p>
                <p className="text-xs text-ink-3">{p.referenceNumber || '—'} · {formatDate(p.paidDate)}</p>
              </div>
              <StatusBadge status={p.status} size="sm" />
              <span className="w-24 text-right text-sm font-semibold text-ink tabular">{formatCurrency(p.amount)}</span>
            </li>
          ))}
          {invoicePayments.length === 0 && (
            <li className="px-4 py-8 text-center text-sm text-ink-3">No payments recorded for this invoice.</li>
          )}
        </ul>
      </Panel>

      <Modal
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        title="Record payment"
        description={`Balance due: ${formatCurrency(balance)}`}
        footer={
          <>
            <Button variant="outline" onClick={() => setPaymentOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={submitPayment} loading={saving} leftIcon={CreditCard}>Record payment</Button>
          </>
        }
      >
        <form onSubmit={submitPayment} noValidate className="flex flex-col gap-4">
          <FormField label="Amount" required error={paymentForm.errors.amount}>
            <CurrencyInput value={paymentForm.values.amount} onChange={(v) => paymentForm.setValue('amount', v)} error={paymentForm.errors.amount} />
          </FormField>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Payment method" required>
              <Select value={paymentForm.values.paymentMethod} onChange={(e) => paymentForm.setValue('paymentMethod', e.target.value)} options={PAYMENT_METHODS} />
            </FormField>
            <FormField label="Paid date">
              <DateInput value={paymentForm.values.paidDate} onChange={(e) => paymentForm.setValue('paidDate', e.target.value)} />
            </FormField>
          </div>
          <FormField label="Reference number" hint="Transaction ID or check number">
            <TextInput value={paymentForm.values.referenceNumber} onChange={(e) => paymentForm.setValue('referenceNumber', e.target.value)} placeholder="e.g. TRX-123456" />
          </FormField>
        </form>
      </Modal>
    </div>
  )
}