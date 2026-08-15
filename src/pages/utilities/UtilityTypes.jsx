import { useState } from 'react'
import { Zap, Plus, Pencil } from 'lucide-react'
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
import { Textarea } from '../../components/ui/Textarea'
import { Select } from '../../components/ui/Select'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Badge } from '../../components/ui/Badge'
import { ENTITY_STATUSES, UTILITY_UNITS } from '../../lib/status'

const emptyForm = { name: '', code: '', unit: 'kWh', description: '', status: 'Active' }

export default function UtilityTypes() {
  const { showToast } = useApp()
  const { data, loading, error, reload } = useAsyncData(() => api.list('utilityTypes'))
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [saving, setSaving] = useState(false)

  const { values, errors, setValue, validate, reset } = useForm(emptyForm, (v) => {
    const errs = {}
    if (!v.name.trim()) errs.name = 'Name is required'
    if (!v.code.trim()) errs.code = 'Code is required'
    if (!v.unit) errs.unit = 'Unit is required'
    return errs
  })

  function openCreate() {
    setEditing(null)
    reset(emptyForm)
    setModalOpen(true)
  }

  function openEdit(row) {
    setEditing(row)
    reset({ name: row.name, code: row.code, unit: row.unit, description: row.description || '', status: row.status })
    setModalOpen(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      if (editing) {
        await api.update('utilityTypes', editing.id, values)
        showToast({ title: 'Utility type updated', message: `${values.name} was saved.`, tone: 'success' })
      } else {
        await api.create('utilityTypes', values, { uniqueFields: ['code'] })
        showToast({ title: 'Utility type created', message: `${values.name} was added.`, tone: 'success' })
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
      await api.remove('utilityTypes', deleteTarget.id)
      showToast({ title: 'Utility type deleted', message: `${deleteTarget.name} was removed.`, tone: 'success' })
      setDeleteTarget(null)
      reload()
    } catch (err) {
      showToast({ title: 'Delete failed', message: err.message, tone: 'danger' })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Utility types"
        description="Kinds of utilities metered and billed"
        icon={Zap}
        actions={
          <Button variant="primary" leftIcon={Plus} onClick={openCreate}>
            Add utility type
          </Button>
        }
      />
      <DataTable
        columns={[
          {
            key: 'name',
            header: 'Name',
            sortable: true,
            render: (u) => (
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-warning-300">
                  <Zap className="size-4.5" aria-hidden="true" />
                </span>
                <span className="font-medium text-ink">{u.name}</span>
              </div>
            ),
            searchValue: (u) => `${u.name} ${u.code}`,
          },
          { key: 'code', header: 'Code', sortable: true, render: (u) => <span className="text-ink-2">{u.code}</span> },
          { key: 'unit', header: 'Unit', render: (u) => <Badge tone="neutral">{u.unit}</Badge> },
          { key: 'description', header: 'Description', render: (u) => <span className="text-ink-2">{u.description || '—'}</span>, hideOnMobile: true },
          { key: 'status', header: 'Status', render: (u) => <StatusBadge status={u.status} /> },
        ]}
        data={data || []}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search utility types…"
        rowActions={(u) => <RowActions onEdit={() => openEdit(u)} onDelete={() => setDeleteTarget(u)} />}
        emptyState={{
          icon: Zap,
          title: 'No utility types',
          description: 'Add types like Electricity, Water, or Gas.',
          actionLabel: 'Add utility type',
          onAction: openCreate,
        }}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit utility type' : 'Add utility type'}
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
            <FormField label="Name" required error={errors.name}>
              <TextInput value={values.name} onChange={(e) => setValue('name', e.target.value)} placeholder="e.g. Electricity" error={errors.name} />
            </FormField>
            <FormField label="Code" required error={errors.code}>
              <TextInput value={values.code} onChange={(e) => setValue('code', e.target.value)} placeholder="e.g. ELEC" error={errors.code} />
            </FormField>
            <FormField label="Unit" required error={errors.unit}>
              <Select value={values.unit} onChange={(e) => setValue('unit', e.target.value)} options={UTILITY_UNITS.map((u) => ({ value: u, label: u }))} error={errors.unit} />
            </FormField>
            <FormField label="Status" required>
              <Select value={values.status} onChange={(e) => setValue('status', e.target.value)} options={ENTITY_STATUSES.map((s) => ({ value: s, label: s }))} />
            </FormField>
          </div>
          <FormField label="Description">
            <Textarea value={values.description} onChange={(e) => setValue('description', e.target.value)} rows={2} />
          </FormField>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget != null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete utility type"
        message={`Delete "${deleteTarget?.name}"?`}
      />
    </div>
  )
}