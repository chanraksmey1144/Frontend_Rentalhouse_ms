import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, DoorOpen, Save } from 'lucide-react'
import { api } from '../../services/api'
import { useForm } from '../../hooks/useForm'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/layout/PageHeader'
import { FormSection, FormGrid } from '../../components/ui/Panel'
import { FormField } from '../../components/ui/FormField'
import { TextInput } from '../../components/ui/TextInput'
import { NumberInput } from '../../components/ui/NumberInput'
import { CurrencyInput } from '../../components/ui/CurrencyInput'
import { Textarea } from '../../components/ui/Textarea'
import { Select } from '../../components/ui/Select'
import { SearchableSelect } from '../../components/ui/SearchableSelect'
import { Checkbox } from '../../components/ui/Checkbox'
import { FileUpload } from '../../components/ui/FileUpload'
import { Button } from '../../components/ui/Button'
import { Skeleton } from '../../components/ui/Skeleton'
import { ErrorState } from '../../components/ui/ErrorState'
import { ROOM_STATUSES } from '../../lib/status'

export default function RoomForm() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { showToast } = useApp()

  const { data: room, loading, error } = useAsyncData(
    () => (isEdit ? api.get('rooms', id) : Promise.resolve(null)),
    [id],
  )
  const { data: houses } = useAsyncData(() => api.list('houses'))
  const { data: roomTypes } = useAsyncData(() => api.list('roomTypes'))
  const { data: amenities } = useAsyncData(() => api.list('amenities'))

  const initialHouse = searchParams.get('house') || ''

  const { values, errors, setValue, validate } = useForm(
    {
      houseId: initialHouse,
      roomTypeId: '',
      roomNumber: '',
      name: '',
      floor: '',
      monthlyRent: null,
      securityDeposit: null,
      capacity: 1,
      status: 'Available',
      description: '',
      amenityIds: [],
      images: [],
    },
    (v) => {
      const errs = {}
      if (!v.houseId) errs.houseId = 'Select a house'
      if (!v.roomTypeId) errs.roomTypeId = 'Select a room type'
      if (!v.roomNumber.trim()) errs.roomNumber = 'Room number is required'
      if (v.floor == null || v.floor === '') errs.floor = 'Floor is required'
      if (v.monthlyRent == null) errs.monthlyRent = 'Monthly rent is required'
      if (v.monthlyRent < 0) errs.monthlyRent = 'Rent cannot be negative'
      if (v.securityDeposit != null && v.securityDeposit < 0) errs.securityDeposit = 'Deposit cannot be negative'
      if (v.capacity == null || v.capacity < 1) errs.capacity = 'Capacity must be at least 1'
      return errs
    },
  )

  useEffect(() => {
    if (room && isEdit) {
      setValue('houseId', room.houseId)
      setValue('roomTypeId', room.roomTypeId)
      setValue('roomNumber', room.roomNumber)
      setValue('name', room.name || '')
      setValue('floor', room.floor ?? '')
      setValue('monthlyRent', room.monthlyRent)
      setValue('securityDeposit', room.securityDeposit)
      setValue('capacity', room.capacity)
      setValue('status', room.status)
      setValue('description', room.description || '')
      setValue('amenityIds', room.amenityIds || [])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room])

  const houseOptions = useMemo(
    () => (houses || []).map((h) => ({ id: h.id, name: `${h.name} (${h.code})` })),
    [houses],
  )
  const typeOptions = useMemo(
    () => (roomTypes || []).map((t) => ({ id: t.id, name: t.name })),
    [roomTypes],
  )

  const [saving, setSaving] = useState(false)

  function toggleAmenity(amenityId) {
    const next = values.amenityIds.includes(amenityId)
      ? values.amenityIds.filter((a) => a !== amenityId)
      : [...values.amenityIds, amenityId]
    setValue('amenityIds', next)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) {
      showToast({ title: 'Check the form', message: 'Please fix the highlighted fields.', tone: 'warning' })
      return
    }
    setSaving(true)
    try {
      const payload = {
        ...values,
        floor: Number(values.floor),
        monthlyRent: Number(values.monthlyRent),
        securityDeposit: values.securityDeposit == null ? null : Number(values.securityDeposit),
        capacity: Number(values.capacity),
      }
      if (isEdit) {
        await api.update('rooms', id, payload)
        showToast({ title: 'Room updated', message: `${values.roomNumber} was saved.`, tone: 'success' })
        navigate(`/properties/rooms/${id}`)
      } else {
        const created = await api.create('rooms', payload, { uniqueFields: ['roomNumber'] })
        showToast({ title: 'Room created', message: `${created.roomNumber} was added.`, tone: 'success' })
        navigate(`/properties/rooms/${created.id}`)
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
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (isEdit && error) {
    return <ErrorState title="Room not found" description={error.message} onRetry={() => navigate('/properties/rooms')} />
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <PageHeader
        title={isEdit ? `Edit room ${room?.roomNumber}` : 'Add room'}
        description={isEdit ? `Update details for ${room?.name}` : 'Create a new rental unit'}
        icon={DoorOpen}
        actions={
          <>
            <Button variant="outline" leftIcon={ArrowLeft} onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" leftIcon={Save} loading={saving}>
              {isEdit ? 'Save changes' : 'Create room'}
            </Button>
          </>
        }
      />

      <FormSection title="Room information" description="Identify the unit within its house">
        <FormGrid columns={2}>
          <FormField label="House" required error={errors.houseId}>
            <SearchableSelect
              value={values.houseId}
              onChange={(v) => setValue('houseId', v)}
              options={houseOptions}
              getOptionValue={(o) => o.id}
              getOptionLabel={(o) => o.name}
              placeholder="Select house"
              error={errors.houseId}
            />
          </FormField>
          <FormField label="Room type" required error={errors.roomTypeId}>
            <SearchableSelect
              value={values.roomTypeId}
              onChange={(v) => setValue('roomTypeId', v)}
              options={typeOptions}
              getOptionValue={(o) => o.id}
              getOptionLabel={(o) => o.name}
              placeholder="Select room type"
              error={errors.roomTypeId}
            />
          </FormField>
          <FormField label="Room number" required error={errors.roomNumber} hint="e.g. 101 or A-202">
            <TextInput value={values.roomNumber} onChange={(e) => setValue('roomNumber', e.target.value)} placeholder="e.g. 101" error={errors.roomNumber} />
          </FormField>
          <FormField label="Room name" hint="Optional display name">
            <TextInput value={values.name} onChange={(e) => setValue('name', e.target.value)} placeholder="e.g. Studio 101" />
          </FormField>
          <FormField label="Floor" required error={errors.floor}>
            <NumberInput value={values.floor} onChange={(v) => setValue('floor', v == null ? '' : v)} decimal={false} allowNegative placeholder="e.g. 1" error={errors.floor} />
          </FormField>
        </FormGrid>
      </FormSection>

      <FormSection title="Pricing" description="Monthly rent and deposit terms">
        <FormGrid columns={2}>
          <FormField label="Monthly rent" required error={errors.monthlyRent}>
            <CurrencyInput value={values.monthlyRent} onChange={(v) => setValue('monthlyRent', v)} placeholder="0.00" error={errors.monthlyRent} />
          </FormField>
          <FormField label="Security deposit" error={errors.securityDeposit}>
            <CurrencyInput value={values.securityDeposit} onChange={(v) => setValue('securityDeposit', v)} placeholder="0.00" error={errors.securityDeposit} />
          </FormField>
        </FormGrid>
      </FormSection>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <FormSection title="Capacity & status">
          <FormGrid columns={1}>
            <FormField label="Capacity" required error={errors.capacity} hint="Maximum number of tenants">
              <NumberInput value={values.capacity} onChange={(v) => setValue('capacity', v ?? 1)} min={1} decimal={false} error={errors.capacity} />
            </FormField>
            <FormField label="Status" required>
              <Select value={values.status} onChange={(e) => setValue('status', e.target.value)} options={ROOM_STATUSES.map((s) => ({ value: s, label: s }))} />
            </FormField>
          </FormGrid>
        </FormSection>
        <FormSection title="Amenities" description="Select the amenities included with this room">
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            {(amenities || []).map((a) => (
              <Checkbox
                key={a.id}
                label={a.name}
                checked={values.amenityIds.includes(a.id)}
                onChange={() => toggleAmenity(a.id)}
              />
            ))}
            {(amenities || []).length === 0 && (
              <p className="text-sm text-ink-3">No amenities configured yet.</p>
            )}
          </div>
        </FormSection>
      </div>

      <FormSection title="Photos" description="Room images used in listings">
        <FileUpload
          value={values.images}
          onChange={(files) => setValue('images', files)}
          accept="image/*"
          multiple
          label="Drop room photos here or click to browse"
        />
      </FormSection>

      <FormSection title="Description">
        <FormField label="Description">
          <Textarea value={values.description} onChange={(e) => setValue('description', e.target.value)} placeholder="Describe the unit, condition, and notable features…" rows={4} />
        </FormField>
      </FormSection>
    </form>
  )
}