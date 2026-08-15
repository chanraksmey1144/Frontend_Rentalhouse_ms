import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CreditCard, Printer, RotateCcw } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/layout/PageHeader'
import { Panel } from '../../components/ui/Panel'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Button } from '../../components/ui/Button'
import { Avatar } from '../../components/ui/Avatar'
import { Modal } from '../../components/ui/Modal'
import { FormField } from '../../components/ui/FormField'
import { CurrencyInput } from '../../components/ui/CurrencyInput'
import { TextInput } from '../../components/ui/TextInput'
import { Select } from '../../components/ui/Select'
import { ErrorState } from '../../components/ui/ErrorState'
import { Skeleton } from '../../components/ui/Skeleton'
import { useForm } from '../../hooks/useForm'
import { formatCurrency, formatDate, getPaymentMethodLabel } from '../../lib/format'
import { REFUND_STATUSES } from '../../lib/status'

export default function PaymentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useApp()
  const [refundOpen, setRefundOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const { data: payment, loading, error, reload } = useAsyncData(() => api.get('payments', id), [id])
  const { data: tenants } = useAsyncData(() => api.list('tenants'))
  const { data: invoices } = useAsyncData(() => api.list('invoices'))
  const { data: contracts } = useAsyncData(() => api.list('contracts'))
  const { data: refunds, reload: reloadRefunds } = useAsyncData(() => api.list('refunds'))

  const tenant = (tenants || []).find((t) => t.id === payment?.tenantId)
  const invoice = (invoices || []).find((i) => i.id === payment?.invoiceId)
  const contract = (contracts || []).find((c) => c.id === payment?.contractId)
  const paymentRefunds = (refunds || []).filter((r) => r.paymentId === id)

  const refundForm = useForm(
    { amount: payment?.amount ?? null, reason: '', status: 'Pending', referenceNumber: '' },
    (v) => {
      const errs = {}
      if (v.amount == null || v.amount <= 0) errs.amount = 'Amount must be greater than 0'
      if (v.amount > (payment?.amount ?? 0)) errs.amount = 'Refund cannot exceed the payment amount'
      if (!v.reason.trim()) errs.reason = 'Reason is required'
      return errs
    },
  )

  function openRefund() {
    refundForm.reset({ amount: payment?.amount ?? null, reason: '', status: 'Pending', referenceNumber: '' })
    setRefundOpen(true)
  }

  async function submitRefund(e) {
    e.preventDefault()
    if (!refundForm.validate()) return
    setSaving(true)
    try {
      await api.create('refunds', {
        paymentId: id,
        amount: refundForm.values.amount,
        reason: refundForm.values.reason,
        status: refundForm.values.status,
        refundedDate: new Date().toISOString().slice(0, 10),
        referenceNumber: refundForm.values.referenceNumber || null,
      })
      await api.update('payments', id, { status: 'Refunded' })
      showToast({ title: 'Refund recorded', message: `${formatCurrency(refundForm.values.amount)} refunded.`, tone: 'success' })
      setRefundOpen(false)
      reload()
      reloadRefunds()
    } catch (err) {
      showToast({ title: 'Refund failed', message: err.message, tone: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  if (error) {
    return <ErrorState type="notfound" title="Payment not found" description={error.message} onRetry={() => navigate('/billing/payments')} />
  }

  if (loading || !payment) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={payment.paymentNumber}
        description={`Recorded ${formatDate(payment.paidDate)}`}
        icon={CreditCard}
        actions={
          <>
            <Button variant="outline" leftIcon={Printer} onClick={() => window.print()}>
              Print receipt
            </Button>
            <Button variant="outline" onClick={() => navigate(`/billing/payments/${id}/edit`)}>
              Edit
            </Button>
            <Button variant="dangerOutline" leftIcon={RotateCcw} onClick={openRefund} disabled={payment.status === 'Refunded'}>
              Refund
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Panel title="Amount" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink tabular">{formatCurrency(payment.amount)}</p>
        </Panel>
        <Panel title="Method" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink capitalize">{getPaymentMethodLabel(payment.paymentMethod)}</p>
        </Panel>
        <Panel title="Paid date" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink">{formatDate(payment.paidDate)}</p>
        </Panel>
        <Panel title="Status" noPadding>
          <div className="px-4 pb-4 pt-1.5"><StatusBadge status={payment.status} /></div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Receipt summary" noPadding>
          <dl className="grid grid-cols-1 gap-y-3 px-4 py-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-ink-3">Payment number</dt>
              <dd className="font-medium text-ink">{payment.paymentNumber}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-3">Reference</dt>
              <dd className="font-medium text-ink tabular">{payment.referenceNumber || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-3">Invoice</dt>
              <dd className="font-medium text-ink">{invoice?.invoiceNumber || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-3">Contract</dt>
              <dd className="font-medium text-ink">{contract?.contractNumber || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-3">Payment method</dt>
              <dd className="font-medium text-ink capitalize">{getPaymentMethodLabel(payment.paymentMethod)}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-3">Amount</dt>
              <dd className="font-semibold text-ink tabular">{formatCurrency(payment.amount)}</dd>
            </div>
          </dl>
          {payment.notes && (
            <div className="border-t border-edge px-4 py-3">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-3">Notes</p>
              <p className="mt-1 text-sm text-ink-2">{payment.notes}</p>
            </div>
          )}
        </Panel>

        <Panel title="Payer" noPadding>
          {tenant ? (
            <div className="flex items-center gap-3 px-4 py-4">
              <Avatar firstName={tenant.firstName} lastName={tenant.lastName} size="lg" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">{tenant.firstName} {tenant.lastName}</p>
                <p className="truncate text-xs text-ink-3">{tenant.email}</p>
                <p className="mt-0.5 text-xs text-ink-3">{tenant.tenantCode}</p>
              </div>
            </div>
          ) : (
            <p className="px-4 py-6 text-center text-sm text-ink-3">No payer linked</p>
          )}
        </Panel>
      </div>

      <Panel
        title="Refunds"
        description="Refunds issued against this payment"
        noPadding
        actions={
          <Button variant="outline" size="sm" leftIcon={RotateCcw} onClick={openRefund} disabled={payment.status === 'Refunded'}>
            Issue refund
          </Button>
        }
      >
        <ul className="divide-y divide-edge">
          {paymentRefunds.map((r) => (
            <li key={r.id} className="flex items-center gap-3 px-4 py-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-info-50 text-info-600 dark:bg-info-500/15 dark:text-info-300">
                <RotateCcw className="size-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-ink">{r.referenceNumber || 'Refund'}</p>
                <p className="truncate text-xs text-ink-3">{r.reason}</p>
              </div>
              <StatusBadge status={r.status} size="sm" />
              <span className="w-24 text-right text-sm font-semibold text-ink tabular">{formatCurrency(r.amount)}</span>
            </li>
          ))}
          {paymentRefunds.length === 0 && (
            <li className="px-4 py-8 text-center text-sm text-ink-3">No refunds issued for this payment.</li>
          )}
        </ul>
      </Panel>

      <Modal
        open={refundOpen}
        onClose={() => setRefundOpen(false)}
        title="Issue refund"
        description={`Refund part or all of ${payment.paymentNumber}`}
        footer={
          <>
            <Button variant="outline" onClick={() => setRefundOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={submitRefund} loading={saving} leftIcon={RotateCcw}>Issue refund</Button>
          </>
        }
      >
        <form onSubmit={submitRefund} noValidate className="flex flex-col gap-4">
          <FormField label="Amount" required error={refundForm.errors.amount}>
            <CurrencyInput value={refundForm.values.amount} onChange={(v) => refundForm.setValue('amount', v)} error={refundForm.errors.amount} />
          </FormField>
          <FormField label="Reason" required error={refundForm.errors.reason}>
            <TextInput value={refundForm.values.reason} onChange={(e) => refundForm.setValue('reason', e.target.value)} placeholder="e.g. Overpayment" error={refundForm.errors.reason} />
          </FormField>
          <FormField label="Status" required>
            <Select value={refundForm.values.status} onChange={(e) => refundForm.setValue('status', e.target.value)} options={REFUND_STATUSES.map((s) => ({ value: s, label: s }))} />
          </FormField>
          <FormField label="Reference number">
            <TextInput value={refundForm.values.referenceNumber} onChange={(e) => refundForm.setValue('referenceNumber', e.target.value)} placeholder="e.g. REF-9003" />
          </FormField>
        </form>
      </Modal>
    </div>
  )
}