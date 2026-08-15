import { useMemo, useState } from 'react'
import { Shield, Plus, Pencil } from 'lucide-react'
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
import { Badge } from '../../components/ui/Badge'
import { Checkbox } from '../../components/ui/Checkbox'
import { formatDate } from '../../lib/format'

export default function Roles() {
  const { showToast } = useApp()
  const { data, loading, error, reload } = useAsyncData(() => api.list('roles'))
  const { data: permissions } = useAsyncData(() => api.list('permissions'))
  const { data: users } = useAsyncData(() => api.list('users'))
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [saving, setSaving] = useState(false)

  const modules = useMemo(() => [...new Set((permissions || []).map((p) => p.module))], [permissions])
  const permissionCount = (role) => (role.permissions || []).length
  const userCount = (roleId) => (users || []).filter((u) => u.roleId === roleId).length

  const { values, errors, setValue, validate, reset } = useForm(
    { name: '', description: '', permissionIds: [] },
    (v) => {
      const errs = {}
      if (!v.name.trim()) errs.name = 'Name is required'
      return errs
    },
  )

  function togglePermission(permId) {
    const set = new Set(values.permissionIds)
    if (set.has(permId)) set.delete(permId)
    else set.add(permId)
    setValue('permissionIds', [...set])
  }

  function toggleModule(module) {
    const modulePerms = (permissions || []).filter((p) => p.module === module).map((p) => p.id)
    const set = new Set(values.permissionIds)
    const allSelected = modulePerms.every((p) => set.has(p))
    if (allSelected) modulePerms.forEach((p) => set.delete(p))
    else modulePerms.forEach((p) => set.add(p))
    setValue('permissionIds', [...set])
  }

  function openCreate() {
    setEditing(null)
    reset({ name: '', description: '', permissionIds: [] })
    setModalOpen(true)
  }

  function openEdit(row) {
    setEditing(row)
    reset({ name: row.name, description: row.description || '', permissionIds: row.permissions || [] })
    setModalOpen(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const payload = { name: values.name, description: values.description || null, permissions: values.permissionIds }
      if (editing) {
        await api.update('roles', editing.id, payload)
        showToast({ title: 'Role updated', message: `${values.name} was saved.`, tone: 'success' })
      } else {
        await api.create('roles', payload, { uniqueFields: ['name'] })
        showToast({ title: 'Role created', message: `${values.name} was added.`, tone: 'success' })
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
    if (userCount(deleteTarget.id) > 0) {
      showToast({ title: 'Cannot delete', message: 'This role is assigned to users.', tone: 'warning' })
      setDeleteTarget(null)
      return
    }
    setDeleting(true)
    try {
      await api.remove('roles', deleteTarget.id)
      showToast({ title: 'Role deleted', message: `${deleteTarget.name} was removed.`, tone: 'success' })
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
        title="Roles"
        description="Groups of permissions assigned to users"
        icon={Shield}
        actions={
          <Button variant="primary" leftIcon={Plus} onClick={openCreate}>
            Add role
          </Button>
        }
      />
      <DataTable
        columns={[
          {
            key: 'name',
            header: 'Role',
            sortable: true,
            render: (r) => (
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-500/15 dark:text-primary-300">
                  <Shield className="size-4.5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-medium text-ink">{r.name}</p>
                  <p className="truncate text-xs text-ink-3">{r.description || '—'}</p>
                </div>
              </div>
            ),
            searchValue: (r) => `${r.name} ${r.description || ''}`,
          },
          { key: 'permissions', header: 'Permissions', render: (r) => <Badge tone="neutral">{permissionCount(r)}</Badge> },
          { key: 'users', header: 'Users', align: 'right', sortable: true, render: (r) => <span className="text-ink-2 tabular">{userCount(r.id)}</span> },
          { key: 'createdAt', header: 'Created', sortable: true, render: (r) => <span className="text-ink-2">{r.createdAt ? formatDate(r.createdAt) : '—'}</span>, hideOnMobile: true },
        ]}
        data={data || []}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search roles…"
        rowActions={(r) => <RowActions onEdit={() => openEdit(r)} onDelete={() => setDeleteTarget(r)} />}
        emptyState={{
          icon: Shield,
          title: 'No roles',
          description: 'Create roles to control what users can do.',
          actionLabel: 'Add role',
          onAction: openCreate,
        }}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add role'}
        className="!max-w-2xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave} loading={saving} leftIcon={Pencil}>
              {editing ? 'Save changes' : 'Create role'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Name" required error={errors.name}>
              <TextInput value={values.name} onChange={(e) => setValue('name', e.target.value)} placeholder="e.g. Property Manager" error={errors.name} />
            </FormField>
            <FormField label="Description">
              <TextInput value={values.description} onChange={(e) => setValue('description', e.target.value)} placeholder="What this role is for" />
            </FormField>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-3">Permissions</p>
            <div className="flex max-h-72 flex-col gap-3 overflow-y-auto rounded-lg border border-edge bg-panel p-3">
              {modules.map((module) => {
                const modulePerms = (permissions || []).filter((p) => p.module === module)
                const allSelected = modulePerms.length > 0 && modulePerms.every((p) => values.permissionIds.includes(p.id))
                return (
                  <div key={module}>
                    <div className="flex items-center gap-2">
                      <Checkbox checked={allSelected} onChange={() => toggleModule(module)} />
                      <span className="text-sm font-medium text-ink capitalize">{module}</span>
                    </div>
                    <div className="mt-1.5 grid grid-cols-1 gap-1 pl-7 sm:grid-cols-2">
                      {modulePerms.map((p) => (
                        <label key={p.id} className="flex cursor-pointer items-center gap-2 rounded px-1 py-0.5 hover:bg-soft">
                          <Checkbox
                            checked={values.permissionIds.includes(p.id)}
                            onChange={() => togglePermission(p.id)}
                          />
                          <span className="text-sm text-ink-2">
                            {p.name} <span className="text-xs text-ink-3">({p.code})</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget != null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete role"
        message={`Delete the "${deleteTarget?.name}" role?`}
      />
    </div>
  )
}