import { useState } from 'react'
import { Tag, Plus, Pencil } from 'lucide-react'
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
import { SearchableSelect } from '../../components/ui/SearchableSelect'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Badge } from '../../components/ui/Badge'
import { formatDate, formatCurrency } from '../../lib/format'
import { ENTITY_STATUSES } from '../../lib/status'

const emptyForm = { utilityTypeId: '', name: '', rate: null, effectiveDate: '', status: 'Active' }

export default function Rates() {
  const { showToast } = useApp()
  const { data, loading, error, reload } = useAsyncData(() => api.list('utilityRates'))
  const { data: utilityTypes } = useAsyncData(() => api.list('utilityTypes'))
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [saving, setSaving] = useState(false)

  const typeById = Object.fromEntries((utilityTypes || []).map((t) => [t.id, t]))
  const typeOptions = (utilityTypes || []).map((t) => ({ id: t.id, name: t.name, unit: t.unit }))

  const { values, errors, setValue, validate, reset } = useForm(emptyForm, (v) => {
    const errs = {}
    if (!v.utilityTypeId) errs.utilityTypeId = 'Select a utility type'
    if (!v.name.trim()) errs.name = 'Name is required'
    if (v.rate == null || v.rate < 0) errs.rate = 'Rate must be 0 or greater'
    if (!v.effectiveDate) errs.effectiveDate = 'Effective date is required'
    return errs
  })

  function openCreate() {
    setEditing(null)
    reset(emptyForm)
    setModalOpen(true)
  }

  function openEdit(row) {
    setEditing(row)
    reset({ utilityTypeId: row.utilityTypeId, name: row.name, rate: row.rate, effectiveDate: row.effectiveDate, status: row.status })
    setModalOpen(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const payload = { ...values, description: null }
      if (editing) {
        await api.update('utilityRates', editing.id, payload)
        showToast({ title: 'Rate updated', message: `${values.name} was saved.`, tone: 'success' })
      } else {
        await api.create('utilityRates', payload, { uniqueFields: ['name'] })
        showToast({ title: 'Rate created', message: `${values.name} was added.`, tone: 'success' })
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
      await api.remove('utilityRates', deleteTarget.id)
      showToast({ title: 'Rate deleted', message: `${deleteTarget.name} was removed.`, tone: 'success' })
      setDeleteTarget(null)
      reload()
    } catch (err) {
      showToast({ title: 'Delete failed', message: err.message, tone: 'danger' })
    } finally {
      setDeleting(false)
    }
  }

  const selectedType = typeById[values.utilityTypeId]

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Utility rates"
        description="Per-unit rates charged for consumption"
        icon={Tag}
        actions={
          <Button variant="primary" leftIcon={Plus} onClick={openCreate}>
            Add rate
          </Button>
        }
      />
      <DataTable
        columns={[
          {
            key: 'name',
            header: 'Rate',
            sortable: true,
            render: (r) => (
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-soft text-ink-2">
                  <Tag className="size-4.5" aria-hidden="true" />
                </span>
                <span className="font-medium text-ink">{r.name}</span>
              </div>
            ),
            searchValue: (r) => r.name,
          },
          { key: 'utilityTypeId', header: 'Utility', sortable: true, render: (r) => <Badge tone="neutral">{typeById[r.utilityTypeId]?.name || '—'}</Badge>, sortValue: (r) => typeById[r.utilityTypeId]?.name || '' },
          { key: 'rate', header: 'Rate / unit', align: 'right', sortable: true, render: (r) => <span className="tabular font-semibold text-ink">{formatCurrency(r.rate)} <span className="text-xs text-ink-3">/{typeById[r.utilityTypeId]?.unit || 'unit'}</span></span> },
          { key: 'effectiveDate', header: 'Effective', sortable: true, render: (r) => <span className="text-ink-2">{formatDate(r.effectiveDate)}</span> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
        data={data || []}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search rates…"
        rowActions={(r) => <RowActions onEdit={() => openEdit(r)} onDelete={() => setDeleteTarget(r)} />}
        emptyState={{
          icon: Tag,
          title: 'No rates',
          description: 'Add per-unit rates for each utility type.',
          actionLabel: 'Add rate',
          onAction: openCreate,
        }}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit rate' : 'Add rate'}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave} loading={saving} leftIcon={Pencil}>
              {editing ? 'Save changes' : 'Create'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Utility type" required error={errors.utilityTypeId}>
              <SearchableSelect
                value={values.utilityTypeId}
                onChange={(v) => setValue('utilityTypeId', v)}
                options={typeOptions}
                getOptionValue={(o) => o.id}
                getOptionLabel={(o) => `${o.name} (${o.unit})`}
                placeholder="Select utility type"
                error={errors.utilityTypeId}
              />
            </FormField>
            <FormField label="Name" required error={errors.name}>
              <TextInput value={values.name} onChange={(e) => setValue('name', e.target.value)} placeholder="e.g. Electricity — residential" error={errors.name} />
            </FormField>
            <FormField label={`Rate per ${selectedType?.unit || 'unit'}`} required error={errors.rate}>
              <NumberInput value={values.rate} onChange={(v) => setValue('rate', v)} min={0} step="0.01" placeholder="0.00" error={errors.rate} />
            </FormField>
            <FormField label="Effective date" required error={errors.effectiveDate}>
              <input type="date" value={values.effectiveDate} onChange={(e) => setValue('effectiveDate', e.target.value)} className="h-9 w-full rounded-lg border border-edge-strong bg-panel px-3 text-sm text-ink focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20" />
            </FormField>
          </div>
          <FormField label="Status" required>
            <select value={values.status} onChange={(e) => setValue('status', e.target.value)} className="h-9 w-full rounded-lg border border-edge-strong bg-panel px-3 text-sm text-ink focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20">
              {ENTITY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </FormField>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget != null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete rate"
        message={`Delete "${deleteTarget?.name}"?`}
      />
    </div>
  )
}