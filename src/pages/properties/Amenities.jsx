import { useState } from 'react'
import { Wifi, Plus, Pencil } from 'lucide-react'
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
import { Select } from '../../components/ui/Select'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { ENTITY_STATUSES } from '../../lib/status'

const emptyForm = { name: '', code: '', status: 'Active' }

export default function Amenities() {
  const { showToast } = useApp()
  const { data, loading, error, reload } = useAsyncData(() => api.list('amenities'))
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
    reset({ name: row.name, code: row.code, status: row.status })
    setModalOpen(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      if (editing) {
        await api.update('amenities', editing.id, values)
        showToast({ title: 'Amenity updated', message: `${values.name} was saved.`, tone: 'success' })
      } else {
        await api.create('amenities', values, { uniqueFields: ['code'] })
        showToast({ title: 'Amenity created', message: `${values.name} was added.`, tone: 'success' })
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
      await api.remove('amenities', deleteTarget.id)
      showToast({ title: 'Amenity deleted', message: `${deleteTarget.name} was removed.`, tone: 'success' })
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
        title="Amenities"
        description="Facilities and features available to rooms"
        icon={Wifi}
        actions={
          <Button variant="primary" leftIcon={Plus} onClick={openCreate}>
            Add amenity
          </Button>
        }
      />
      <DataTable
        columns={[
          {
            key: 'name',
            header: 'Name',
            sortable: true,
            render: (a) => (
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-300">
                  <Wifi className="size-4.5" aria-hidden="true" />
                </span>
                <span className="font-medium text-ink">{a.name}</span>
              </div>
            ),
            searchValue: (a) => `${a.name} ${a.code}`,
          },
          { key: 'code', header: 'Code', sortable: true, render: (a) => <span className="text-ink-2">{a.code}</span> },
          { key: 'status', header: 'Status', render: (a) => <StatusBadge status={a.status} /> },
        ]}
        data={data || []}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search amenities…"
        rowActions={(a) => (
          <RowActions onEdit={() => openEdit(a)} onDelete={() => setDeleteTarget(a)} />
        )}
        emptyState={{
          icon: Wifi,
          title: 'No amenities',
          description: 'Add amenities like Wi-Fi, parking, or laundry.',
          actionLabel: 'Add amenity',
          onAction: openCreate,
        }}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit amenity' : 'Add amenity'}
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
            <TextInput value={values.name} onChange={(e) => setValue('name', e.target.value)} placeholder="e.g. Air Conditioning" error={errors.name} />
          </FormField>
          <FormField label="Code" required error={errors.code}>
            <TextInput value={values.code} onChange={(e) => setValue('code', e.target.value)} placeholder="e.g. AC" error={errors.code} />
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
        title="Delete amenity"
        message={`Delete "${deleteTarget?.name}"?`}
      />
    </div>
  )
}