import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Building2, Save } from 'lucide-react'
import { api } from '../../services/api'
import { useForm } from '../../hooks/useForm'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/layout/PageHeader'
import { FormSection, FormGrid } from '../../components/ui/Panel'
import { FormField } from '../../components/ui/FormField'
import { TextInput } from '../../components/ui/TextInput'
import { NumberInput } from '../../components/ui/NumberInput'
import { Textarea } from '../../components/ui/Textarea'
import { Select } from '../../components/ui/Select'
import { Button } from '../../components/ui/Button'
import { ErrorState } from '../../components/ui/ErrorState'
import { Skeleton } from '../../components/ui/Skeleton'
import { HOUSE_STATUSES } from '../../lib/status'
import { useAsyncData } from '../../hooks/useAsyncData'

export default function HouseForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { showToast } = useApp()
  const { data: house, loading, error } = useAsyncData(
    () => (isEdit ? api.get('houses', id) : Promise.resolve(null)),
    [id],
  )
  const { data: brands } = useAsyncData(() => api.list('brands'))

  const { values, errors, setValue, validate } = useForm(
    {
      name: '',
      code: '',
      brandId: '',
      status: 'Active',
      address: '',
      city: '',
      state: '',
      country: 'USA',
      postalCode: '',
      latitude: '',
      longitude: '',
      totalRooms: 0,
      availableRooms: 0,
      description: '',
    },
    (v) => {
      const errs = {}
      if (!v.name.trim()) errs.name = 'House name is required'
      if (!v.code.trim()) errs.code = 'House code is required'
      if (!v.brandId) errs.brandId = 'Select a brand'
      if (v.totalRooms == null || v.totalRooms < 0) errs.totalRooms = 'Total rooms cannot be negative'
      if (v.availableRooms == null || v.availableRooms < 0) errs.availableRooms = 'Available rooms cannot be negative'
      if (v.availableRooms > v.totalRooms) errs.availableRooms = 'Available rooms cannot exceed total rooms'
      if (v.latitude !== '' && (v.latitude < -90 || v.latitude > 90)) errs.latitude = 'Latitude must be between -90 and 90'
      if (v.longitude !== '' && (v.longitude < -180 || v.longitude > 180)) errs.longitude = 'Longitude must be between -180 and 180'
      return errs
    },
  )

  useEffect(() => {
    if (house && isEdit) {
      setValue('name', house.name)
      setValue('code', house.code)
      setValue('brandId', house.brandId)
      setValue('status', house.status)
      setValue('address', house.address)
      setValue('city', house.city)
      setValue('state', house.state)
      setValue('country', house.country)
      setValue('postalCode', house.postalCode)
      setValue('latitude', house.latitude ?? '')
      setValue('longitude', house.longitude ?? '')
      setValue('totalRooms', house.totalRooms)
      setValue('availableRooms', house.availableRooms)
      setValue('description', house.description || '')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [house])

  const [saving, setSaving] = useState(false)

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
        latitude: values.latitude === '' ? null : Number(values.latitude),
        longitude: values.longitude === '' ? null : Number(values.longitude),
        totalRooms: Number(values.totalRooms),
        availableRooms: Number(values.availableRooms),
      }
      if (isEdit) {
        await api.update('houses', id, payload)
        showToast({ title: 'House updated', message: `${values.name} was saved.`, tone: 'success' })
      } else {
        const created = await api.create('houses', payload, { uniqueFields: ['code'] })
        showToast({ title: 'House created', message: `${values.name} was added.`, tone: 'success' })
        navigate(`/properties/houses/${created.id}`)
        return
      }
      navigate(`/properties/houses/${id}`)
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
    return <ErrorState title="House not found" description={error.message} onRetry={() => navigate('/properties/houses')} />
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <PageHeader
        title={isEdit ? `Edit ${house?.name}` : 'Add house'}
        description={isEdit ? `Update details for house ${house?.code}` : 'Create a new residential property'}
        icon={Building2}
        actions={
          <>
            <Button variant="outline" leftIcon={ArrowLeft} onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" leftIcon={Save} loading={saving}>
              {isEdit ? 'Save changes' : 'Create house'}
            </Button>
          </>
        }
      />

      <FormSection title="Basic information" description="Core identity and ownership">
        <FormGrid columns={2}>
          <FormField label="House name" required error={errors.name} hint="e.g. Sunrise Residence">
            <TextInput
              value={values.name}
              onChange={(e) => setValue('name', e.target.value)}
              placeholder="e.g. Sunrise Residence"
              error={errors.name}
            />
          </FormField>
          <FormField label="House code" required error={errors.code} hint="Unique reference, e.g. H-1001">
            <TextInput
              value={values.code}
              onChange={(e) => setValue('code', e.target.value)}
              placeholder="e.g. H-1001"
              error={errors.code}
            />
          </FormField>
          <FormField label="Brand" required error={errors.brandId}>
            <Select
              value={values.brandId}
              onChange={(e) => setValue('brandId', e.target.value)}
              placeholder="Select brand"
              options={(brands || []).map((b) => ({ value: b.id, label: b.name }))}
              error={errors.brandId}
            />
          </FormField>
          <FormField label="Status" required>
            <Select value={values.status} onChange={(e) => setValue('status', e.target.value)} options={HOUSE_STATUSES.map((s) => ({ value: s, label: s }))} />
          </FormField>
        </FormGrid>
      </FormSection>

      <FormSection title="Location" description="Physical address and map coordinates">
        <FormGrid columns={2}>
          <FormField label="Address" className="sm:col-span-2">
            <TextInput value={values.address} onChange={(e) => setValue('address', e.target.value)} placeholder="Street address" />
          </FormField>
          <FormField label="City">
            <TextInput value={values.city} onChange={(e) => setValue('city', e.target.value)} placeholder="e.g. San Diego" />
          </FormField>
          <FormField label="State / Province">
            <TextInput value={values.state} onChange={(e) => setValue('state', e.target.value)} placeholder="e.g. CA" />
          </FormField>
          <FormField label="Country">
            <TextInput value={values.country} onChange={(e) => setValue('country', e.target.value)} placeholder="e.g. USA" />
          </FormField>
          <FormField label="Postal code">
            <TextInput value={values.postalCode} onChange={(e) => setValue('postalCode', e.target.value)} placeholder="e.g. 92103" />
          </FormField>
          <FormField label="Latitude" hint="Decimal degrees, e.g. 32.7457" error={errors.latitude}>
            <NumberInput value={values.latitude} onChange={(v) => setValue('latitude', v == null ? '' : v)} placeholder="e.g. 32.7457" allowNegative error={errors.latitude} />
          </FormField>
          <FormField label="Longitude" hint="Decimal degrees, e.g. -117.1633" error={errors.longitude}>
            <NumberInput value={values.longitude} onChange={(v) => setValue('longitude', v == null ? '' : v)} placeholder="e.g. -117.1633" allowNegative error={errors.longitude} />
          </FormField>
        </FormGrid>
      </FormSection>

      <FormSection title="Property information" description="Room counts and general notes">
        <FormGrid columns={2}>
          <FormField label="Total rooms" required error={errors.totalRooms}>
            <NumberInput value={values.totalRooms} onChange={(v) => setValue('totalRooms', v ?? 0)} min={0} decimal={false} error={errors.totalRooms} />
          </FormField>
          <FormField label="Available rooms" required error={errors.availableRooms}>
            <NumberInput value={values.availableRooms} onChange={(v) => setValue('availableRooms', v ?? 0)} min={0} decimal={false} error={errors.availableRooms} />
          </FormField>
          <FormField label="Description" className="sm:col-span-2">
            <Textarea value={values.description} onChange={(e) => setValue('description', e.target.value)} placeholder="Describe the property, amenities, and special conditions…" rows={4} />
          </FormField>
        </FormGrid>
      </FormSection>
    </form>
  )
}