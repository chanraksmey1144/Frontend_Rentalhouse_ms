import { useState } from 'react'
import { Layers, Plus, Pencil } from 'lucide-react'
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
import { ENTITY_STATUSES } from '../../lib/status'

const emptyForm = { name: '', code: '', description: '', status: 'Active' }

export default function RoomTypes() {
  const { showToast } = useApp()
  const { data, loading, error, reload } = useAsyncData(() => api.list('roomTypes'))
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [saving, setSaving] = useState(false)

  const { values, errors, setValue, validate, reset } = useForm(emptyForm, (v) => {
    const errs = {}
    if (!v.name.trim()) errs.name = 'Name is required'
    if (!v.code.trim()) errs.code = 'Code is required'
    return errs
  })

  function openCreate() {
    setEditing(null)
    reset(emptyForm)
    setModalOpen(true)
  }

  function openEdit(row) {
    setEditing(row)
    reset({ name: row.name, code: row.code, description: row.description || '', status: row.status })
    setModalOpen(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      if (editing) {
        await api.update('roomTypes', editing.id, values)
        showToast({ title: 'Room type updated', message: `${values.name} was saved.`, tone: 'success' })
      } else {
        await api.create('roomTypes', values, { uniqueFields: ['code'] })
        showToast({ title: 'Room type created', message: `${values.name} was added.`, tone: 'success' })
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
      await api.remove('roomTypes', deleteTarget.id)
      showToast({ title: 'Room type deleted', message: `${deleteTarget.name} was removed.`, tone: 'success' })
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
        title="Room types"
        description="Categories that define unit configurations"
        icon={Layers}
        actions={
          <Button variant="primary" leftIcon={Plus} onClick={openCreate}>
            Add room type
          </Button>
        }
      />
      <DataTable
        columns={[
          {
            key: 'name',
            header: 'Name',
            sortable: true,
            render: (r) => (
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-500/15 dark:text-primary-300">
                  <Layers className="size-4.5" aria-hidden="true" />
                </span>
                <span className="font-medium text-ink">{r.name}</span>
              </div>
            ),
            searchValue: (r) => `${r.name} ${r.code}`,
          },
          { key: 'code', header: 'Code', sortable: true, render: (r) => <span className="text-ink-2">{r.code}</span> },
          { key: 'description', header: 'Description', render: (r) => <span className="text-ink-2">{r.description || '—'}</span>, hideOnMobile: true },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
        data={data || []}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search room types…"
        rowActions={(r) => (
          <RowActions
            onEdit={() => openEdit(r)}
            onDelete={() => setDeleteTarget(r)}
          />
        )}
        emptyState={{
          icon: Layers,
          title: 'No room types',
          description: 'Add room types such as Studio, 1 Bedroom, or Shared Room.',
          actionLabel: 'Add room type',
          onAction: openCreate,
        }}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit room type' : 'Add room type'}
        description="Configure a unit configuration used by rooms"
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
          <FormField label="Name" required error={errors.name}>
            <TextInput value={values.name} onChange={(e) => setValue('name', e.target.value)} placeholder="e.g. Studio" error={errors.name} />
          </FormField>
          <FormField label="Code" required error={errors.code} hint="Short reference, e.g. STD">
            <TextInput value={values.code} onChange={(e) => setValue('code', e.target.value)} placeholder="e.g. STD" error={errors.code} />
          </FormField>
          <FormField label="Description">
            <Textarea value={values.description} onChange={(e) => setValue('description', e.target.value)} rows={2} />
          </FormField>
          <FormField label="Status" required>
            <Select value={values.status} onChange={(e) => setValue('status', e.target.value)} options={ENTITY_STATUSES.map((s) => ({ value: s, label: s }))} />
          </FormField>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget != null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete room type"
        message={`Delete "${deleteTarget?.name}"? Rooms using this type will keep their configuration.`}
      />
    </div>
  )
}