import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Gauge, Save } from 'lucide-react'
import { api } from '../../services/api'
import { useForm } from '../../hooks/useForm'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/layout/PageHeader'
import { FormSection, FormGrid } from '../../components/ui/Panel'
import { FormField } from '../../components/ui/FormField'
import { TextInput } from '../../components/ui/TextInput'
import { DateInput } from '../../components/ui/DateInput'
import { SearchableSelect } from '../../components/ui/SearchableSelect'
import { Select } from '../../components/ui/Select'
import { Button } from '../../components/ui/Button'
import { Skeleton } from '../../components/ui/Skeleton'
import { ErrorState } from '../../components/ui/ErrorState'
import { METER_STATUSES } from '../../lib/status'

export default function MeterForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { showToast } = useApp()

  const { data: meter, loading, error } = useAsyncData(
    () => (isEdit ? api.get('meters', id) : Promise.resolve(null)),
    [id],
  )
  const { data: houses } = useAsyncData(() => api.list('houses'))
  const { data: rooms } = useAsyncData(() => api.list('rooms'))
  const { data: utilityTypes } = useAsyncData(() => api.list('utilityTypes'))

  const { values, errors, setValue, validate } = useForm(
    { houseId: '', roomId: '', utilityTypeId: '', meterNumber: '', installedDate: '', status: 'Active' },
    (v) => {
      const errs = {}
      if (!v.houseId) errs.houseId = 'Select a house'
      if (!v.utilityTypeId) errs.utilityTypeId = 'Select a utility type'
      if (!v.meterNumber.trim()) errs.meterNumber = 'Meter number is required'
      if (!v.installedDate) errs.installedDate = 'Installed date is required'
      return errs
    },
  )

  useEffect(() => {
    if (meter && isEdit) {
      setValue('houseId', meter.houseId)
      setValue('roomId', meter.roomId || '')
      setValue('utilityTypeId', meter.utilityTypeId)
      setValue('meterNumber', meter.meterNumber)
      setValue('installedDate', meter.installedDate)
      setValue('status', meter.status)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meter])

  const houseOptions = useMemo(() => (houses || []).map((h) => ({ id: h.id, name: h.name })), [houses])
  const roomOptions = useMemo(() => {
    const filtered = (rooms || []).filter((r) => !values.houseId || r.houseId === values.houseId)
    return filtered.map((r) => ({ id: r.id, name: `${r.roomNumber} — ${r.name || 'Room'}` }))
  }, [rooms, values.houseId])
  const typeOptions = useMemo(() => (utilityTypes || []).map((t) => ({ id: t.id, name: t.name })), [utilityTypes])

  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) {
      showToast({ title: 'Check the form', message: 'Please fix the highlighted fields.', tone: 'warning' })
      return
    }
    setSaving(true)
    try {
      const payload = { ...values, roomId: values.roomId || null }
      if (isEdit) {
        await api.update('meters', id, payload)
        showToast({ title: 'Meter updated', message: `${values.meterNumber} was saved.`, tone: 'success' })
        navigate(`/utilities/meters/${id}`)
      } else {
        const created = await api.create('meters', payload, { uniqueFields: ['meterNumber'] })
        showToast({ title: 'Meter created', message: `${created.meterNumber} was added.`, tone: 'success' })
        navigate(`/utilities/meters/${created.id}`)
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
        <Skeleton className="h-72 w-full" />
      </div>
    )
  }

  if (isEdit && error) {
    return <ErrorState title="Meter not found" description={error.message} onRetry={() => navigate('/utilities/meters')} />
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <PageHeader
        title={isEdit ? `Edit meter ${meter?.meterNumber}` : 'Add meter'}
        description="Register a utility meter for a property"
        icon={Gauge}
        actions={
          <>
            <Button variant="outline" leftIcon={ArrowLeft} onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" leftIcon={Save} loading={saving}>
              {isEdit ? 'Save changes' : 'Create meter'}
            </Button>
          </>
        }
      />

      <FormSection title="Meter information" description="Where the meter is installed and what it measures">
        <FormGrid columns={2}>
          <FormField label="House" required error={errors.houseId}>
            <SearchableSelect
              value={values.houseId}
              onChange={(v) => {
                setValue('houseId', v)
                setValue('roomId', '')
              }}
              options={houseOptions}
              getOptionValue={(o) => o.id}
              getOptionLabel={(o) => o.name}
              placeholder="Select house"
              error={errors.houseId}
            />
          </FormField>
          <FormField label="Room" hint="Leave empty for a building-wide meter">
            <SearchableSelect
              value={values.roomId}
              onChange={(v) => setValue('roomId', v)}
              options={roomOptions}
              getOptionValue={(o) => o.id}
              getOptionLabel={(o) => o.name}
              placeholder={values.houseId ? 'Select room' : 'Select a house first'}
              disabled={!values.houseId}
            />
          </FormField>
          <FormField label="Utility type" required error={errors.utilityTypeId}>
            <SearchableSelect
              value={values.utilityTypeId}
              onChange={(v) => setValue('utilityTypeId', v)}
              options={typeOptions}
              getOptionValue={(o) => o.id}
              getOptionLabel={(o) => o.name}
              placeholder="Select utility type"
              error={errors.utilityTypeId}
            />
          </FormField>
          <FormField label="Meter number" required error={errors.meterNumber}>
            <TextInput value={values.meterNumber} onChange={(e) => setValue('meterNumber', e.target.value)} placeholder="e.g. EL-1010-01" error={errors.meterNumber} />
          </FormField>
          <FormField label="Installed date" required error={errors.installedDate}>
            <DateInput value={values.installedDate} onChange={(e) => setValue('installedDate', e.target.value)} error={errors.installedDate} />
          </FormField>
          <FormField label="Status" required>
            <Select value={values.status} onChange={(e) => setValue('status', e.target.value)} options={METER_STATUSES.map((s) => ({ value: s, label: s }))} />
          </FormField>
        </FormGrid>
      </FormSection>
    </form>
  )
}