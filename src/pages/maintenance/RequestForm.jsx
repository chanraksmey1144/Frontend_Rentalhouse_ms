import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Wrench } from 'lucide-react'
import { api } from '../../services/api'
import { useForm } from '../../hooks/useForm'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/layout/PageHeader'
import { FormSection, FormGrid } from '../../components/ui/Panel'
import { FormField } from '../../components/ui/FormField'
import { TextInput } from '../../components/ui/TextInput'
import { Textarea } from '../../components/ui/Textarea'
import { DateInput } from '../../components/ui/DateInput'
import { Select } from '../../components/ui/Select'
import { SearchableSelect } from '../../components/ui/SearchableSelect'
import { Button } from '../../components/ui/Button'
import { Skeleton } from '../../components/ui/Skeleton'
import { ErrorState } from '../../components/ui/ErrorState'
import { MAINTENANCE_STATUSES, MAINTENANCE_PRIORITIES } from '../../lib/status'

const REPORTED_BY_TYPES = ['Tenant', 'Staff', 'Other']

export default function RequestForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { showToast } = useApp()

  const { data: request, loading, error } = useAsyncData(
    () => (isEdit ? api.get('maintenanceRequests', id) : Promise.resolve(null)),
    [id],
  )
  const { data: houses } = useAsyncData(() => api.list('houses'))
  const { data: rooms } = useAsyncData(() => api.list('rooms'))
  const { data: tenants } = useAsyncData(() => api.list('tenants'))
  const { data: categories } = useAsyncData(() => api.list('maintenanceCategories'))

  const { values, errors, setValue, validate } = useForm(
    {
      title: '',
      houseId: '',
      roomId: '',
      categoryId: '',
      priority: 'Medium',
      status: 'Reported',
      description: '',
      reportedByType: 'Tenant',
      tenantId: '',
      requestedDate: new Date().toISOString().slice(0, 10),
    },
    (v) => {
      const errs = {}
      if (!v.title.trim()) errs.title = 'Title is required'
      if (!v.houseId) errs.houseId = 'Select a house'
      if (!v.categoryId) errs.categoryId = 'Select a category'
      if (v.reportedByType === 'Tenant' && !v.tenantId) errs.tenantId = 'Select the reporting tenant'
      if (!v.requestedDate) errs.requestedDate = 'Date is required'
      return errs
    },
  )

  useEffect(() => {
    if (request && isEdit) {
      setValue('title', request.title)
      setValue('houseId', request.houseId || '')
      setValue('roomId', request.roomId || '')
      setValue('categoryId', request.categoryId || '')
      setValue('priority', request.priority)
      setValue('status', request.status)
      setValue('description', request.description || '')
      setValue('reportedByType', request.reportedByType || 'Tenant')
      setValue('tenantId', request.tenantId || '')
      setValue('requestedDate', request.requestedDate)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request])

  const houseOptions = useMemo(() => (houses || []).map((h) => ({ id: h.id, name: h.name })), [houses])
  const roomOptions = useMemo(() => {
    const filtered = (rooms || []).filter((r) => !values.houseId || r.houseId === values.houseId)
    return filtered.map((r) => ({ id: r.id, name: `${r.roomNumber} — ${r.name || 'Room'}` }))
  }, [rooms, values.houseId])
  const tenantOptions = useMemo(
    () => (tenants || []).filter((t) => !values.houseId || t.houseId === values.houseId).map((t) => ({ id: t.id, name: `${t.firstName} ${t.lastName}` })),
    [tenants, values.houseId],
  )
  const categoryOptions = useMemo(() => (categories || []).map((c) => ({ id: c.id, name: c.name })), [categories])

  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) {
      showToast({ title: 'Check the form', message: 'Please fix the highlighted fields.', tone: 'warning' })
      return
    }
    setSaving(true)
    try {
      const payload = { ...values, roomId: values.roomId || null, tenantId: values.tenantId || null }
      if (isEdit) {
        await api.update('maintenanceRequests', id, payload)
        showToast({ title: 'Request updated', message: `${values.title} was saved.`, tone: 'success' })
        navigate(`/maintenance/requests/${id}`)
      } else {
        const created = await api.create('maintenanceRequests', payload)
        showToast({ title: 'Request created', message: `${created.title} was added.`, tone: 'success' })
        navigate(`/maintenance/requests/${created.id}`)
      }
    } catch (err) {
      showToast({ title: isEdit ? 'Update failed' : 'Create failed', message: err.message, tone: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  if (isEdit && loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-80 w-full" />
      </div>
    )
  }

  if (isEdit && error) {
    return <ErrorState title="Request not found" description={error.message} onRetry={() => navigate('/maintenance/requests')} />
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <PageHeader
        title={isEdit ? 'Edit maintenance request' : 'New maintenance request'}
        description="Report or update a maintenance issue"
        icon={Wrench}
        actions={
          <>
            <Button variant="outline" leftIcon={ArrowLeft} onClick={() => navigate(-1)}>Cancel</Button>
            <Button type="submit" variant="primary" leftIcon={Save} loading={saving}>
              {isEdit ? 'Save changes' : 'Create request'}
            </Button>
          </>
        }
      />

      <FormSection title="Request details" description="What needs attention and where">
        <FormGrid columns={2}>
          <FormField label="Title" required error={errors.title}>
            <TextInput value={values.title} onChange={(e) => setValue('title', e.target.value)} placeholder="e.g. Leaking kitchen tap" error={errors.title} />
          </FormField>
          <FormField label="Category" required error={errors.categoryId}>
            <SearchableSelect value={values.categoryId} onChange={(v) => setValue('categoryId', v)} options={categoryOptions} getOptionValue={(o) => o.id} getOptionLabel={(o) => o.name} placeholder="Select category" error={errors.categoryId} />
          </FormField>
          <FormField label="House" required error={errors.houseId}>
            <SearchableSelect value={values.houseId} onChange={(v) => { setValue('houseId', v); setValue('roomId', ''); setValue('tenantId', '') }} options={houseOptions} getOptionValue={(o) => o.id} getOptionLabel={(o) => o.name} placeholder="Select house" error={errors.houseId} />
          </FormField>
          <FormField label="Room" hint="Optional">
            <SearchableSelect value={values.roomId} onChange={(v) => setValue('roomId', v)} options={roomOptions} getOptionValue={(o) => o.id} getOptionLabel={(o) => o.name} placeholder={values.houseId ? 'Select room' : 'Select a house first'} disabled={!values.houseId} />
          </FormField>
          <FormField label="Priority" required>
            <Select value={values.priority} onChange={(e) => setValue('priority', e.target.value)} options={MAINTENANCE_PRIORITIES.map((p) => ({ value: p, label: p }))} />
          </FormField>
          <FormField label="Status" required>
            <Select value={values.status} onChange={(e) => setValue('status', e.target.value)} options={MAINTENANCE_STATUSES.map((s) => ({ value: s, label: s }))} />
          </FormField>
          <FormField label="Reported by" required>
            <Select value={values.reportedByType} onChange={(e) => setValue('reportedByType', e.target.value)} options={REPORTED_BY_TYPES.map((t) => ({ value: t, label: t }))} />
          </FormField>
          {values.reportedByType === 'Tenant' && (
            <FormField label="Tenant" required error={errors.tenantId}>
              <SearchableSelect value={values.tenantId} onChange={(v) => setValue('tenantId', v)} options={tenantOptions} getOptionValue={(o) => o.id} getOptionLabel={(o) => o.name} placeholder={values.houseId ? 'Select tenant' : 'Select a house first'} disabled={!values.houseId} error={errors.tenantId} />
            </FormField>
          )}
          <FormField label="Requested date" required error={errors.requestedDate}>
            <DateInput value={values.requestedDate} onChange={(e) => setValue('requestedDate', e.target.value)} error={errors.requestedDate} />
          </FormField>
        </FormGrid>
        <FormField label="Description" hint="Describe the issue in detail">
          <Textarea value={values.description} onChange={(e) => setValue('description', e.target.value)} rows={4} placeholder="What happened, when, and any relevant details…" />
        </FormField>
      </FormSection>
    </form>
  )
}