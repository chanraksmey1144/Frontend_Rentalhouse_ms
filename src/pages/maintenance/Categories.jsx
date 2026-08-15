import { useState } from 'react'
import { FolderCog, Plus, Pencil } from 'lucide-react'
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

const emptyForm = { name: '', description: '', status: 'Active' }

export default function Categories() {
  const { showToast } = useApp()
  const { data, loading, error, reload } = useAsyncData(() => api.list('maintenanceCategories'))
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [saving, setSaving] = useState(false)

  const { values, errors, setValue, validate, reset } = useForm(emptyForm, (v) => {
    const errs = {}
    if (!v.name.trim()) errs.name = 'Name is required'
    return errs
  })

  function openCreate() {
    setEditing(null)
    reset(emptyForm)
    setModalOpen(true)
  }

  function openEdit(row) {
    setEditing(row)
    reset({ name: row.name, description: row.description || '', status: row.status })
    setModalOpen(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      if (editing) {
        await api.update('maintenanceCategories', editing.id, values)
        showToast({ title: 'Category updated', message: `${values.name} was saved.`, tone: 'success' })
      } else {
        await api.create('maintenanceCategories', values, { uniqueFields: ['name'] })
        showToast({ title: 'Category created', message: `${values.name} was added.`, tone: 'success' })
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
      await api.remove('maintenanceCategories', deleteTarget.id)
      showToast({ title: 'Category deleted', message: `${deleteTarget.name} was removed.`, tone: 'success' })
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
        title="Maintenance categories"
        description="Group maintenance requests by type of work"
        icon={FolderCog}
        actions={
          <Button variant="primary" leftIcon={Plus} onClick={openCreate}>
            Add category
          </Button>
        }
      />
      <DataTable
        columns={[
          {
            key: 'name',
            header: 'Name',
            sortable: true,
            render: (c) => (
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-soft text-ink-2">
                  <FolderCog className="size-4.5" aria-hidden="true" />
                </span>
                <span className="font-medium text-ink">{c.name}</span>
              </div>
            ),
            searchValue: (c) => `${c.name} ${c.description || ''}`,
          },
          { key: 'description', header: 'Description', render: (c) => <span className="text-ink-2">{c.description || '—'}</span> },
          { key: 'status', header: 'Status', render: (c) => <StatusBadge status={c.status} /> },
        ]}
        data={data || []}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search categories…"
        rowActions={(c) => <RowActions onEdit={() => openEdit(c)} onDelete={() => setDeleteTarget(c)} />}
        emptyState={{
          icon: FolderCog,
          title: 'No categories',
          description: 'Add categories like Plumbing, Electrical, or Painting.',
          actionLabel: 'Add category',
          onAction: openCreate,
        }}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit category' : 'Add category'}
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
            <TextInput value={values.name} onChange={(e) => setValue('name', e.target.value)} placeholder="e.g. Plumbing" error={errors.name} />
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
        title="Delete category"
        message={`Delete "${deleteTarget?.name}"?`}
      />
    </div>
  )
}