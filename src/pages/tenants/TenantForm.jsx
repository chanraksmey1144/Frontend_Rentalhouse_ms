import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Users } from 'lucide-react'
import { api } from '../../services/api'
import { useForm, required, validEmail, validPhone } from '../../hooks/useForm'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/layout/PageHeader'
import { FormSection, FormGrid } from '../../components/ui/Panel'
import { FormField } from '../../components/ui/FormField'
import { TextInput } from '../../components/ui/TextInput'
import { Select } from '../../components/ui/Select'
import { DateInput } from '../../components/ui/DateInput'
import { Button } from '../../components/ui/Button'
import { Skeleton } from '../../components/ui/Skeleton'
import { ErrorState } from '../../components/ui/ErrorState'
import { GENDER_OPTIONS, OCCUPATION_TYPES, ID_TYPES, ENTITY_STATUSES } from '../../lib/status'

export default function TenantForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { showToast } = useApp()

  const { data: tenant, loading, error } = useAsyncData(
    () => (isEdit ? api.get('tenants', id) : Promise.resolve(null)),
    [id],
  )

  const { values, errors, setValue, validate } = useForm(
    {
      firstName: '',
      lastName: '',
      gender: '',
      dateOfBirth: '',
      phone: '',
      email: '',
      address: '',
      occupationType: '',
      occupation: '',
      schoolCompany: '',
      idType: '',
      idNumber: '',
      status: 'Active',
    },
    (v) => {
      const errs = {}
      if (!v.firstName.trim()) errs.firstName = required()(v.firstName)
      if (!v.lastName.trim()) errs.lastName = required()(v.lastName)
      if (!v.gender) errs.gender = required()(v.gender)
      if (v.dateOfBirth && new Date(v.dateOfBirth) > new Date()) errs.dateOfBirth = 'Date of birth cannot be in the future'
      if (v.email && validEmail(v.email)) errs.email = validEmail(v.email)
      if (v.phone && validPhone(v.phone)) errs.phone = validPhone(v.phone)
      if (v.idType && !v.idNumber.trim()) errs.idNumber = 'ID number is required with an ID type'
      if (!v.idType && v.idNumber.trim()) errs.idType = 'Select an ID type'
      return errs
    },
  )

  useEffect(() => {
    if (tenant && isEdit) {
      setValue('firstName', tenant.firstName)
      setValue('lastName', tenant.lastName)
      setValue('gender', tenant.gender)
      setValue('dateOfBirth', tenant.dateOfBirth)
      setValue('phone', tenant.phone)
      setValue('email', tenant.email)
      setValue('address', tenant.address || '')
      setValue('occupationType', tenant.occupationType || '')
      setValue('occupation', tenant.occupation || '')
      setValue('schoolCompany', tenant.schoolCompany || '')
      setValue('idType', tenant.idType || '')
      setValue('idNumber', tenant.idNumber || '')
      setValue('status', tenant.status)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenant])

  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) {
      showToast({ title: 'Check the form', message: 'Please fix the highlighted fields.', tone: 'warning' })
      return
    }
    setSaving(true)
    try {
      if (isEdit) {
        await api.update('tenants', id, values)
        showToast({ title: 'Tenant updated', message: `${values.firstName} ${values.lastName} was saved.`, tone: 'success' })
        navigate(`/tenants/${id}`)
      } else {
        const created = await api.create('tenants', values, { uniqueFields: ['email'] })
        showToast({ title: 'Tenant created', message: `${created.firstName} ${created.lastName} was added.`, tone: 'success' })
        navigate(`/tenants/${created.id}`)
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
    return <ErrorState title="Tenant not found" description={error.message} onRetry={() => navigate('/tenants')} />
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <PageHeader
        title={isEdit ? `Edit ${tenant?.firstName} ${tenant?.lastName}` : 'Add tenant'}
        description={isEdit ? tenant?.tenantCode : 'Create a new tenant profile'}
        icon={Users}
        actions={
          <>
            <Button variant="outline" leftIcon={ArrowLeft} onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" leftIcon={Save} loading={saving}>
              {isEdit ? 'Save changes' : 'Create tenant'}
            </Button>
          </>
        }
      />

      <FormSection title="Personal information" description="Basic identity details">
        <FormGrid columns={2}>
          <FormField label="First name" required error={errors.firstName}>
            <TextInput value={values.firstName} onChange={(e) => setValue('firstName', e.target.value)} placeholder="e.g. Alicia" error={errors.firstName} />
          </FormField>
          <FormField label="Last name" required error={errors.lastName}>
            <TextInput value={values.lastName} onChange={(e) => setValue('lastName', e.target.value)} placeholder="e.g. Torres" error={errors.lastName} />
          </FormField>
          <FormField label="Gender" required error={errors.gender}>
            <Select value={values.gender} onChange={(e) => setValue('gender', e.target.value)} options={GENDER_OPTIONS.map((g) => ({ value: g, label: g }))} error={errors.gender} />
          </FormField>
          <FormField label="Date of birth" error={errors.dateOfBirth}>
            <DateInput value={values.dateOfBirth} onChange={(e) => setValue('dateOfBirth', e.target.value)} error={errors.dateOfBirth} />
          </FormField>
        </FormGrid>
      </FormSection>

      <FormSection title="Contact information" description="How to reach this tenant">
        <FormGrid columns={2}>
          <FormField label="Phone" required error={errors.phone}>
            <TextInput value={values.phone} onChange={(e) => setValue('phone', e.target.value)} placeholder="+1 555 014 2201" error={errors.phone} />
          </FormField>
          <FormField label="Email" required error={errors.email}>
            <TextInput value={values.email} onChange={(e) => setValue('email', e.target.value)} type="email" placeholder="tenant@example.com" error={errors.email} />
          </FormField>
          <FormField label="Address" className="sm:col-span-2">
            <TextInput value={values.address} onChange={(e) => setValue('address', e.target.value)} placeholder="Street address" />
          </FormField>
        </FormGrid>
      </FormSection>

      <FormSection title="Employment" description="Occupation and employer information">
        <FormGrid columns={2}>
          <FormField label="Occupation type">
            <Select value={values.occupationType} onChange={(e) => setValue('occupationType', e.target.value)} options={OCCUPATION_TYPES.map((o) => ({ value: o, label: o }))} />
          </FormField>
          <FormField label="Occupation">
            <TextInput value={values.occupation} onChange={(e) => setValue('occupation', e.target.value)} placeholder="e.g. Registered Nurse" />
          </FormField>
          <FormField label="School / Company" className="sm:col-span-2">
            <TextInput value={values.schoolCompany} onChange={(e) => setValue('schoolCompany', e.target.value)} placeholder="e.g. Mercy General Hospital" />
          </FormField>
        </FormGrid>
      </FormSection>

      <FormSection title="Identification" description="Government-issued identification">
        <FormGrid columns={2}>
          <FormField label="ID type" error={errors.idType}>
            <Select value={values.idType} onChange={(e) => setValue('idType', e.target.value)} options={ID_TYPES.map((i) => ({ value: i, label: i }))} error={errors.idType} />
          </FormField>
          <FormField label="ID number" error={errors.idNumber}>
            <TextInput value={values.idNumber} onChange={(e) => setValue('idNumber', e.target.value)} placeholder="Document number" error={errors.idNumber} />
          </FormField>
        </FormGrid>
      </FormSection>

      <FormSection title="Status">
        <FormGrid columns={2}>
          <FormField label="Tenant status" required>
            <Select value={values.status} onChange={(e) => setValue('status', e.target.value)} options={ENTITY_STATUSES.map((s) => ({ value: s, label: s }))} />
          </FormField>
        </FormGrid>
      </FormSection>
    </form>
  )
}