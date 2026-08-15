import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, CreditCard, Save } from 'lucide-react'
import { api } from '../../services/api'
import { useForm } from '../../hooks/useForm'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/layout/PageHeader'
import { FormSection, FormGrid } from '../../components/ui/Panel'
import { FormField } from '../../components/ui/FormField'
import { CurrencyInput } from '../../components/ui/CurrencyInput'
import { DateInput } from '../../components/ui/DateInput'
import { TextInput } from '../../components/ui/TextInput'
import { Textarea } from '../../components/ui/Textarea'
import { Select } from '../../components/ui/Select'
import { SearchableSelect } from '../../components/ui/SearchableSelect'
import { Button } from '../../components/ui/Button'
import { Skeleton } from '../../components/ui/Skeleton'
import { ErrorState } from '../../components/ui/ErrorState'
import { PAYMENT_METHODS, PAYMENT_STATUSES } from '../../lib/status'

export default function PaymentForm() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { showToast } = useApp()

  const { data: payment, loading, error } = useAsyncData(
    () => (isEdit ? api.get('payments', id) : Promise.resolve(null)),
    [id],
  )
  const { data: invoices } = useAsyncData(() => api.list('invoices'))
  const { data: tenants } = useAsyncData(() => api.list('tenants'))
  const { data: contracts } = useAsyncData(() => api.list('contracts'))

  const initialInvoice = searchParams.get('invoice') || ''

  const { values, errors, setValue, validate } = useForm(
    {
      invoiceId: initialInvoice,
      paymentMethod: 'bank_transfer',
      amount: null,
      paidDate: new Date().toISOString().slice(0, 10),
      referenceNumber: '',
      status: 'Paid',
      notes: '',
    },
    (v) => {
      const errs = {}
      if (!v.invoiceId) errs.invoiceId = 'Select an invoice'
      if (v.amount == null || v.amount <= 0) errs.amount = 'Amount must be greater than 0'
      return errs
    },
  )

  useEffect(() => {
    if (payment && isEdit) {
      setValue('invoiceId', payment.invoiceId)
      setValue('paymentMethod', payment.paymentMethod)
      setValue('amount', payment.amount)
      setValue('paidDate', payment.paidDate)
      setValue('referenceNumber', payment.referenceNumber || '')
      setValue('status', payment.status)
      setValue('notes', payment.notes || '')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payment])

  const invoiceOptions = (invoices || []).map((i) => ({
    id: i.id,
    name: `${i.invoiceNumber} · ${i.status} · ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(i.total)}`,
  }))

  const selectedInvoice = (invoices || []).find((i) => i.id === values.invoiceId)
  const tenantForInvoice = selectedInvoice?.contractId
    ? (tenants || []).find((t) => t.id === (contracts || []).find((c) => c.id === selectedInvoice.contractId)?.primaryTenantId)
    : null

  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) {
      showToast({ title: 'Check the form', message: 'Please fix the highlighted fields.', tone: 'warning' })
      return
    }
    setSaving(true)
    try {
      const payload = {
        ...values,
        amount: Number(values.amount),
        invoiceId: values.invoiceId,
        contractId: selectedInvoice?.contractId,
        tenantId: tenantForInvoice?.id || null,
        referenceNumber: values.referenceNumber || null,
        notes: values.notes || null,
      }
      if (isEdit) {
        await api.update('payments', id, payload)
        showToast({ title: 'Payment updated', message: `Payment ${id} was saved.`, tone: 'success' })
        navigate(`/billing/payments/${id}`)
      } else {
        const created = await api.create('payments', payload)
        await api.update('invoices', created.invoiceId, {
          status: created.status === 'Paid' ? 'Paid' : 'Partially Paid',
        })
        showToast({ title: 'Payment recorded', message: `${created.paymentNumber} was recorded.`, tone: 'success' })
        navigate(`/billing/payments/${created.id}`)
      }
    } catch (err) {
      showToast({ title: isEdit ? 'Update failed' : 'Record failed', message: err.message, tone: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  if (isEdit && loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-72 w-full" />
      </div>
    )
  }

  if (isEdit && error) {
    return <ErrorState title="Payment not found" description={error.message} onRetry={() => navigate('/billing/payments')} />
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <PageHeader
        title={isEdit ? 'Edit payment' : 'Record payment'}
        description={isEdit ? `Update payment ${payment?.paymentNumber}` : 'Record a payment received from a tenant'}
        icon={CreditCard}
        actions={
          <>
            <Button variant="outline" leftIcon={ArrowLeft} onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" leftIcon={Save} loading={saving}>
              {isEdit ? 'Save changes' : 'Record payment'}
            </Button>
          </>
        }
      />

      <FormSection title="Payment details" description="Which invoice this payment settles">
        <FormGrid columns={2}>
          <FormField label="Invoice" required error={errors.invoiceId}>
            <SearchableSelect
              value={values.invoiceId}
              onChange={(v) => setValue('invoiceId', v)}
              options={invoiceOptions}
              getOptionValue={(o) => o.id}
              getOptionLabel={(o) => o.name}
              placeholder="Select invoice"
              error={errors.invoiceId}
            />
          </FormField>
          {tenantForInvoice && (
            <FormField label="Tenant" hint="Derived from the selected invoice">
              <div className="flex h-9 items-center rounded-lg border border-edge-strong bg-subtle px-3 text-sm text-ink-2">
                {tenantForInvoice.firstName} {tenantForInvoice.lastName}
              </div>
            </FormField>
          )}
          <FormField label="Amount" required error={errors.amount}>
            <CurrencyInput value={values.amount} onChange={(v) => setValue('amount', v)} placeholder="0.00" error={errors.amount} />
          </FormField>
          <FormField label="Payment method" required>
            <Select value={values.paymentMethod} onChange={(e) => setValue('paymentMethod', e.target.value)} options={PAYMENT_METHODS} />
          </FormField>
          <FormField label="Paid date" required>
            <DateInput value={values.paidDate} onChange={(e) => setValue('paidDate', e.target.value)} />
          </FormField>
          <FormField label="Reference number" hint="Transaction ID or check number">
            <TextInput value={values.referenceNumber} onChange={(e) => setValue('referenceNumber', e.target.value)} placeholder="e.g. TRX-123456" />
          </FormField>
          <FormField label="Status" required>
            <Select value={values.status} onChange={(e) => setValue('status', e.target.value)} options={PAYMENT_STATUSES.map((s) => ({ value: s, label: s }))} />
          </FormField>
          <FormField label="Notes" className="sm:col-span-2">
            <Textarea value={values.notes} onChange={(e) => setValue('notes', e.target.value)} rows={3} />
          </FormField>
        </FormGrid>
      </FormSection>
    </form>
  )
}