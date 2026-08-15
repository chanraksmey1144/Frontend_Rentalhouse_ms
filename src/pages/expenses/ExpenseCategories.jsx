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
import { Select } from '../../components/ui/Select'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { ENTITY_STATUSES } from '../../lib/status'

const emptyForm = { name: '', status: 'Active' }

export default function ExpenseCategories() {
  const { showToast } = useApp()
  const { data, loading, error, reload } = useAsyncData(() => api.list('expenseCategories'))
  const { data: expenses } = useAsyncData(() => api.list('expenses'))
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [saving, setSaving] = useState(false)

  const usageCount = {}
  for (const e of expenses || []) usageCount[e.categoryId] = (usageCount[e.categoryId] || 0) + 1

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
    reset({ name: row.name, status: row.status })
    setModalOpen(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      if (editing) {
        await api.update('expenseCategories', editing.id, values)
        showToast({ title: 'Category updated', message: `${values.name} was saved.`, tone: 'success' })
      } else {
        await api.create('expenseCategories', values, { uniqueFields: ['name'] })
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
    if (usageCount[deleteTarget.id]) {
      showToast({ title: 'Cannot delete', message: 'This category has expenses attached to it.', tone: 'warning' })
      setDeleteTarget(null)
      return
    }
    setDeleting(true)
    try {
      await api.remove('expenseCategories', deleteTarget.id)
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
        title="Expense categories"
        description="Categorise property spending"
        icon={Layers}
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
                  <Layers className="size-4.5" aria-hidden="true" />
                </span>
                <span className="font-medium text-ink">{c.name}</span>
              </div>
            ),
            searchValue: (c) => c.name,
          },
          { key: 'usage', header: 'Expenses', align: 'right', sortable: true, render: (c) => <span className="text-ink-2 tabular">{usageCount[c.id] || 0}</span> },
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
          icon: Layers,
          title: 'No categories',
          description: 'Add categories like Utilities, Maintenance, or Supplies.',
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
            <TextInput value={values.name} onChange={(e) => setValue('name', e.target.value)} placeholder="e.g. Utilities" error={errors.name} />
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