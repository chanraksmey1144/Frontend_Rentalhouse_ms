import { useState } from 'react'
import { Receipt, Plus, Pencil, Eye } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useForm } from '../../hooks/useForm'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/layout/PageHeader'
import { DataTable } from '../../components/data/DataTable'
import { RowActions } from '../../components/data/RowActions'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { FormField } from '../../components/ui/FormField'
import { TextInput } from '../../components/ui/TextInput'
import { NumberInput } from '../../components/ui/NumberInput'
import { DateInput } from '../../components/ui/DateInput'
import { Select } from '../../components/ui/Select'
import { SearchableSelect } from '../../components/ui/SearchableSelect'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Badge } from '../../components/ui/Badge'
import { formatDate, formatCurrency } from '../../lib/format'
import { EXPENSE_STATUSES, PAYMENT_METHODS } from '../../lib/status'

const emptyForm = {
  houseId: '',
  categoryId: '',
  payee: '',
  description: '',
  amount: null,
  tax: null,
  paymentMethod: 'bank_transfer',
  date: new Date().toISOString().slice(0, 10),
  status: 'Paid',
  receiptUrl: '',
}

export default function Expenses() {
  const { showToast } = useApp()
  const { data, loading, error, reload } = useAsyncData(() => api.list('expenses'))
  const { data: houses } = useAsyncData(() => api.list('houses'))
  const { data: categories } = useAsyncData(() => api.list('expenseCategories'))
  const [modalOpen, setModalOpen] = useState(false)
  const [viewing, setViewing] = useState(null)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [saving, setSaving] = useState(false)

  const houseById = Object.fromEntries((houses || []).map((h) => [h.id, h]))
  const categoryById = Object.fromEntries((categories || []).map((c) => [c.id, c]))
  const houseOptions = (houses || []).map((h) => ({ id: h.id, name: h.name }))
  const categoryOptions = (categories || []).map((c) => ({ id: c.id, name: c.name }))

  const { values, errors, setValue, validate, reset } = useForm(emptyForm, (v) => {
    const errs = {}
    if (!v.houseId) errs.houseId = 'Select a house'
    if (!v.categoryId) errs.categoryId = 'Select a category'
    if (!v.payee.trim()) errs.payee = 'Payee is required'
    if (!v.description.trim()) errs.description = 'Description is required'
    if (v.amount == null || v.amount <= 0) errs.amount = 'Amount must be greater than 0'
    if (!v.date) errs.date = 'Date is required'
    return errs
  })

  function openCreate() {
    setEditing(null)
    reset(emptyForm)
    setModalOpen(true)
  }

  function openEdit(row) {
    setEditing(row)
    reset({
      houseId: row.houseId,
      categoryId: row.categoryId,
      payee: row.payee,
      description: row.description,
      amount: row.amount,
      tax: row.tax ?? null,
      paymentMethod: row.paymentMethod,
      date: row.date,
      status: row.status,
      receiptUrl: row.receiptUrl || '',
    })
    setModalOpen(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const payload = { ...values, tax: values.tax == null ? 0 : values.tax, receiptUrl: values.receiptUrl || null }
      if (editing) {
        await api.update('expenses', editing.id, payload)
        showToast({ title: 'Expense updated', message: `${values.payee} was saved.`, tone: 'success' })
      } else {
        await api.create('expenses', payload)
        showToast({ title: 'Expense created', message: `${values.payee} was recorded.`, tone: 'success' })
      }
      setModalOpen(false)
      reload()
    } catch (err) {
      showToast({ title: 'Save failed', message: err.message, tone: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.remove('expenses', deleteTarget.id)
      showToast({ title: 'Expense deleted', message: `The expense was removed.`, tone: 'success' })
      setDeleteTarget(null)
      reload()
    } catch (err) {
      showToast({ title: 'Delete failed', message: err.message, tone: 'danger' })
    } finally {
      setDeleting(false)
    }
  }

  const total = (data || []).filter((x) => x.status !== 'Draft').reduce((s, x) => s + x.amount + (x.tax || 0), 0)

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Expenses"
        description={`${(data || []).length} recorded · total ${formatCurrency(total)}`}
        icon={Receipt}
        actions={
          <Button variant="primary" leftIcon={Plus} onClick={openCreate}>
            Add expense
          </Button>
        }
      />
      <DataTable
        columns={[
          {
            key: 'payee',
            header: 'Payee',
            sortable: true,
            render: (x) => (
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-danger-50 text-danger-600 dark:bg-danger-500/15 dark:text-danger-300">
                  <Receipt className="size-4.5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{x.payee}</p>
                  <p className="truncate text-xs text-ink-3">{x.expenseNumber}</p>
                </div>
              </div>
            ),
            searchValue: (x) => `${x.payee} ${x.description} ${x.expenseNumber}`,
          },
          { key: 'categoryId', header: 'Category', sortable: true, render: (x) => <Badge tone="neutral">{categoryById[x.categoryId]?.name || '—'}</Badge>, sortValue: (x) => categoryById[x.categoryId]?.name || '' },
          { key: 'houseId', header: 'House', render: (x) => <span className="text-ink-2">{houseById[x.houseId]?.name || '—'}</span>, hideOnMobile: true },
          { key: 'amount', header: 'Amount', align: 'right', sortable: true, render: (x) => <span className="tabular font-semibold text-ink">{formatCurrency(x.amount + (x.tax || 0))}</span> },
          { key: 'date', header: 'Date', sortable: true, render: (x) => <span className="text-ink-2">{formatDate(x.date)}</span> },
          { key: 'status', header: 'Status', render: (x) => <StatusBadge status={x.status} /> },
        ]}
        data={data || []}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search expenses…"
        filters={[
          { key: 'status', label: 'All statuses', type: 'status', options: EXPENSE_STATUSES.map((s) => ({ value: s, label: s })) },
          { key: 'categoryId', label: 'All categories', options: categoryOptions },
        ]}
        rowActions={(x) => (
          <RowActions
            onView={() => setViewing(x)}
            onEdit={() => openEdit(x)}
            onDelete={() => setDeleteTarget(x)}
          />
        )}
        emptyState={{
          icon: Receipt,
          title: 'No expenses',
          description: 'Record property expenses here.',
          actionLabel: 'Add expense',
          onAction: openCreate,
        }}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit expense' : 'Add expense'}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave} loading={saving} leftIcon={editing ? Pencil : Plus}>
              {editing ? 'Save changes' : 'Create'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="House" required error={errors.houseId}>
              <SearchableSelect value={values.houseId} onChange={(v) => setValue('houseId', v)} options={houseOptions} getOptionValue={(o) => o.id} getOptionLabel={(o) => o.name} placeholder="Select house" error={errors.houseId} />
            </FormField>
            <FormField label="Category" required error={errors.categoryId}>
              <SearchableSelect value={values.categoryId} onChange={(v) => setValue('categoryId', v)} options={categoryOptions} getOptionValue={(o) => o.id} getOptionLabel={(o) => o.name} placeholder="Select category" error={errors.categoryId} />
            </FormField>
            <FormField label="Payee" required error={errors.payee}>
              <TextInput value={values.payee} onChange={(e) => setValue('payee', e.target.value)} placeholder="e.g. City Electric Co." error={errors.payee} />
            </FormField>
            <FormField label="Description" required error={errors.description}>
              <TextInput value={values.description} onChange={(e) => setValue('description', e.target.value)} placeholder="e.g. Monthly electricity bill" error={errors.description} />
            </FormField>
            <FormField label="Amount" required error={errors.amount}>
              <NumberInput value={values.amount} onChange={(v) => setValue('amount', v)} min={0} step="0.01" placeholder="0.00" error={errors.amount} />
            </FormField>
            <FormField label="Tax">
              <NumberInput value={values.tax} onChange={(v) => setValue('tax', v)} min={0} step="0.01" placeholder="0.00" />
            </FormField>
            <FormField label="Payment method" required>
              <Select value={values.paymentMethod} onChange={(e) => setValue('paymentMethod', e.target.value)} options={PAYMENT_METHODS.map((m) => ({ value: m.value, label: m.label }))} />
            </FormField>
            <FormField label="Status" required>
              <Select value={values.status} onChange={(e) => setValue('status', e.target.value)} options={EXPENSE_STATUSES.map((s) => ({ value: s, label: s }))} />
            </FormField>
            <FormField label="Date" required error={errors.date}>
              <DateInput value={values.date} onChange={(e) => setValue('date', e.target.value)} error={errors.date} />
            </FormField>
            <FormField label="Receipt URL">
              <TextInput value={values.receiptUrl} onChange={(e) => setValue('receiptUrl', e.target.value)} placeholder="https://…" />
            </FormField>
          </div>
        </form>
      </Modal>

      <Modal open={viewing != null} onClose={() => setViewing(null)} title={viewing?.expenseNumber}>
        {viewing && (
          <div className="flex flex-col gap-4">
            <dl className="grid grid-cols-1 gap-y-3 text-sm sm:grid-cols-2">
              <div><dt className="text-xs text-ink-3">Payee</dt><dd className="font-medium text-ink">{viewing.payee}</dd></div>
              <div><dt className="text-xs text-ink-3">Description</dt><dd className="font-medium text-ink">{viewing.description}</dd></div>
              <div><dt className="text-xs text-ink-3">House</dt><dd className="font-medium text-ink">{houseById[viewing.houseId]?.name || '—'}</dd></div>
              <div><dt className="text-xs text-ink-3">Category</dt><dd className="font-medium text-ink">{categoryById[viewing.categoryId]?.name || '—'}</dd></div>
              <div><dt className="text-xs text-ink-3">Amount</dt><dd className="font-semibold text-ink tabular">{formatCurrency(viewing.amount + (viewing.tax || 0))}</dd></div>
              <div><dt className="text-xs text-ink-3">Date</dt><dd className="font-medium text-ink">{formatDate(viewing.date)}</dd></div>
              <div><dt className="text-xs text-ink-3">Payment method</dt><dd className="font-medium text-ink capitalize">{viewing.paymentMethod?.replace('_', ' ') || '—'}</dd></div>
              <div><dt className="text-xs text-ink-3">Status</dt><dd><StatusBadge status={viewing.status} size="sm" /></dd></div>
            </dl>
            {viewing.receiptUrl && (
              <a href={viewing.receiptUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-medium text-primary-600 dark:text-primary-400">
                <Eye className="size-4" aria-hidden="true" /> View receipt
              </a>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={deleteTarget != null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete expense"
        message={`Delete the expense to ${deleteTarget?.payee}?`}
      />
    </div>
  )
}