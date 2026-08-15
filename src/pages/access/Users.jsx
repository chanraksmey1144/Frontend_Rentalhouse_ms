import { useState } from 'react'
import { UsersRound, Plus, Pencil } from 'lucide-react'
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
import { SearchableSelect } from '../../components/ui/SearchableSelect'
import { Avatar } from '../../components/ui/Avatar'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Badge } from '../../components/ui/Badge'
import { formatDate } from '../../lib/format'
import { USER_STATUSES } from '../../lib/status'

const emptyForm = { firstName: '', lastName: '', email: '', phone: '', roleId: '', status: 'Active' }

export default function Users() {
  const { showToast } = useApp()
  const { data, loading, error, reload } = useAsyncData(() => api.list('users'))
  const { data: roles } = useAsyncData(() => api.list('roles'))
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [saving, setSaving] = useState(false)

  const roleById = Object.fromEntries((roles || []).map((r) => [r.id, r]))
  const roleOptions = (roles || []).map((r) => ({ id: r.id, name: r.name }))

  const { values, errors, setValue, validate, reset } = useForm(emptyForm, (v) => {
    const errs = {}
    if (!v.firstName.trim()) errs.firstName = 'First name is required'
    if (!v.lastName.trim()) errs.lastName = 'Last name is required'
    if (!v.email.trim()) errs.email = 'Email is required'
    if (!/^\S+@\S+\.\S+$/.test(v.email)) errs.email = 'Enter a valid email'
    if (!v.roleId) errs.roleId = 'Select a role'
    return errs
  })

  function openCreate() {
    setEditing(null)
    reset(emptyForm)
    setModalOpen(true)
  }

  function openEdit(row) {
    setEditing(row)
    reset({ firstName: row.firstName, lastName: row.lastName, email: row.email, phone: row.phone || '', roleId: row.roleId, status: row.status })
    setModalOpen(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const payload = { ...values, phone: values.phone || null }
      if (editing) {
        await api.update('users', editing.id, payload)
        showToast({ title: 'User updated', message: `${values.firstName} ${values.lastName} was saved.`, tone: 'success' })
      } else {
        await api.create('users', payload, { uniqueFields: ['email'] })
        showToast({ title: 'User created', message: `${values.firstName} ${values.lastName} was added.`, tone: 'success' })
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
      await api.remove('users', deleteTarget.id)
      showToast({ title: 'User deleted', message: `${deleteTarget.firstName} ${deleteTarget.lastName} was removed.`, tone: 'success' })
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
        title="Users"
        description="People who can access this workspace"
        icon={UsersRound}
        actions={
          <Button variant="primary" leftIcon={Plus} onClick={openCreate}>
            Add user
          </Button>
        }
      />
      <DataTable
        columns={[
          {
            key: 'name',
            header: 'User',
            sortable: true,
            render: (u) => (
              <div className="flex items-center gap-3">
                <Avatar firstName={u.firstName} lastName={u.lastName} size="md" />
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{u.firstName} {u.lastName}</p>
                  <p className="truncate text-xs text-ink-3">{u.email}</p>
                </div>
              </div>
            ),
            searchValue: (u) => `${u.firstName} ${u.lastName} ${u.email} ${u.phone || ''}`,
          },
          { key: 'roleId', header: 'Role', sortable: true, render: (u) => <Badge tone="neutral">{roleById[u.roleId]?.name || '—'}</Badge>, sortValue: (u) => roleById[u.roleId]?.name || '' },
          { key: 'phone', header: 'Phone', render: (u) => <span className="text-ink-2">{u.phone || '—'}</span>, hideOnMobile: true },
          { key: 'createdAt', header: 'Added', sortable: true, render: (u) => <span className="text-ink-2">{u.createdAt ? formatDate(u.createdAt) : '—'}</span>, hideOnMobile: true },
          { key: 'status', header: 'Status', render: (u) => <StatusBadge status={u.status} /> },
        ]}
        data={data || []}
        loading={loading}
        error={error}
        onRetry={reload}
        searchable
        searchPlaceholder="Search users…"
        filters={[
          { key: 'status', label: 'All statuses', type: 'status', options: USER_STATUSES.map((s) => ({ value: s, label: s })) },
          { key: 'roleId', label: 'All roles', options: roleOptions },
        ]}
        rowActions={(u) => <RowActions onEdit={() => openEdit(u)} onDelete={() => setDeleteTarget(u)} />}
        emptyState={{
          icon: UsersRound,
          title: 'No users',
          description: 'Invite team members to this workspace.',
          actionLabel: 'Add user',
          onAction: openCreate,
        }}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit user' : 'Add user'}
        description={editing ? editing.email : 'The user will be invited to join the workspace'}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave} loading={saving} leftIcon={Pencil}>
              {editing ? 'Save changes' : 'Invite user'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="First name" required error={errors.firstName}>
              <TextInput value={values.firstName} onChange={(e) => setValue('firstName', e.target.value)} error={errors.firstName} />
            </FormField>
            <FormField label="Last name" required error={errors.lastName}>
              <TextInput value={values.lastName} onChange={(e) => setValue('lastName', e.target.value)} error={errors.lastName} />
            </FormField>
            <FormField label="Email" required error={errors.email}>
              <TextInput type="email" value={values.email} onChange={(e) => setValue('email', e.target.value)} placeholder="name@company.com" error={errors.email} />
            </FormField>
            <FormField label="Phone">
              <TextInput value={values.phone} onChange={(e) => setValue('phone', e.target.value)} placeholder="+1 555 000 0000" />
            </FormField>
            <FormField label="Role" required error={errors.roleId}>
              <SearchableSelect value={values.roleId} onChange={(v) => setValue('roleId', v)} options={roleOptions} getOptionValue={(o) => o.id} getOptionLabel={(o) => o.name} placeholder="Select role" error={errors.roleId} />
            </FormField>
            <FormField label="Status" required>
              <Select value={values.status} onChange={(e) => setValue('status', e.target.value)} options={USER_STATUSES.map((s) => ({ value: s, label: s }))} />
            </FormField>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget != null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete user"
        message={`Remove ${deleteTarget?.firstName} ${deleteTarget?.lastName} from the workspace?`}
      />
    </div>
  )
}