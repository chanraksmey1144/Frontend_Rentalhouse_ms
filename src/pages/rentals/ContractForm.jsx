import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, FileText, Save, Star, X } from 'lucide-react'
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
import { DateInput } from '../../components/ui/DateInput'
import { SearchableSelect } from '../../components/ui/SearchableSelect'
import { Select } from '../../components/ui/Select'
import { Button } from '../../components/ui/Button'
import { Avatar } from '../../components/ui/Avatar'
import { Skeleton } from '../../components/ui/Skeleton'
import { ErrorState } from '../../components/ui/ErrorState'
import { CONTRACT_STATUSES } from '../../lib/status'

export default function ContractForm() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { showToast } = useApp()

  const { data: contract, loading, error } = useAsyncData(
    () => (isEdit ? api.get('contracts', id) : Promise.resolve(null)),
    [id],
  )
  const { data: houses } = useAsyncData(() => api.list('houses'))
  const { data: rooms } = useAsyncData(() => api.list('rooms'))
  const { data: tenants } = useAsyncData(() => api.list('tenants'))

  const { values, errors, setValue, validate } = useForm(
    {
      contractNumber: '',
      houseId: searchParams.get('house') || '',
      roomId: searchParams.get('room') || '',
      tenantIds: [],
      primaryTenantId: '',
      startDate: '',
      endDate: '',
      monthlyRent: null,
      securityDeposit: null,
      dueDay: 1,
      status: 'Pending',
      notes: '',
    },
    (v) => {
      const errs = {}
      if (!v.contractNumber.trim()) errs.contractNumber = 'Contract number is required'
      if (!v.houseId) errs.houseId = 'Select a house'
      if (!v.roomId) errs.roomId = 'Select a room'
      if (v.tenantIds.length === 0) errs.tenantIds = 'Add at least one tenant'
      if (!v.startDate) errs.startDate = 'Start date is required'
      if (!v.endDate) errs.endDate = 'End date is required'
      if (v.startDate && v.endDate && v.endDate < v.startDate) errs.endDate = 'End date cannot be before start date'
      if (v.monthlyRent == null) errs.monthlyRent = 'Monthly rent is required'
      if (v.monthlyRent < 0) errs.monthlyRent = 'Rent cannot be negative'
      if (v.securityDeposit != null && v.securityDeposit < 0) errs.securityDeposit = 'Deposit cannot be negative'
      if (v.dueDay == null || v.dueDay < 1 || v.dueDay > 31) errs.dueDay = 'Due day must be between 1 and 31'
      return errs
    },
  )

  useEffect(() => {
    if (contract && isEdit) {
      setValue('contractNumber', contract.contractNumber)
      setValue('houseId', contract.houseId)
      setValue('roomId', contract.roomId)
      setValue('tenantIds', contract.tenantIds)
      setValue('primaryTenantId', contract.primaryTenantId)
      setValue('startDate', contract.startDate)
      setValue('endDate', contract.endDate)
      setValue('monthlyRent', contract.monthlyRent)
      setValue('securityDeposit', contract.securityDeposit)
      setValue('dueDay', contract.dueDay)
      setValue('status', contract.status)
      setValue('notes', contract.notes || '')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract])

  const houseOptions = useMemo(() => (houses || []).map((h) => ({ id: h.id, name: `${h.name} (${h.code})` })), [houses])
  const roomOptions = useMemo(() => {
    const filtered = (rooms || []).filter((r) => !values.houseId || r.houseId === values.houseId)
    return filtered.map((r) => ({ id: r.id, name: `${r.roomNumber} — ${r.name || 'Room'}` }))
  }, [rooms, values.houseId])
  const tenantOptions = useMemo(
    () => (tenants || []).map((t) => ({ id: t.id, name: `${t.firstName} ${t.lastName} (${t.tenantCode})` })),
    [tenants],
  )

  const selectedTenants = useMemo(
    () => values.tenantIds.map((tid) => (tenants || []).find((t) => t.id === tid)).filter(Boolean),
    [values.tenantIds, tenants],
  )

  function addTenant(tenantId) {
    if (!tenantId || values.tenantIds.includes(tenantId)) return
    const next = [...values.tenantIds, tenantId]
    setValue('tenantIds', next)
    if (!values.primaryTenantId) setValue('primaryTenantId', tenantId)
  }

  function removeTenant(tenantId) {
    const next = values.tenantIds.filter((t) => t !== tenantId)
    setValue('tenantIds', next)
    if (values.primaryTenantId === tenantId) setValue('primaryTenantId', next[0] || '')
  }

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
        monthlyRent: Number(values.monthlyRent),
        securityDeposit: values.securityDeposit == null ? null : Number(values.securityDeposit),
        dueDay: Number(values.dueDay),
        primaryTenantId: values.primaryTenantId || values.tenantIds[0],
      }
      if (isEdit) {
        await api.update('contracts', id, payload)
        showToast({ title: 'Contract updated', message: `${values.contractNumber} was saved.`, tone: 'success' })
        navigate(`/rentals/contracts/${id}`)
      } else {
        const created = await api.create('contracts', payload, { uniqueFields: ['contractNumber'] })
        showToast({ title: 'Contract created', message: `${created.contractNumber} was created.`, tone: 'success' })
        navigate(`/rentals/contracts/${created.id}`)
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
    return <ErrorState title="Contract not found" description={error.message} onRetry={() => navigate('/rentals/contracts')} />
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <PageHeader
        title={isEdit ? `Edit ${contract?.contractNumber}` : 'New contract'}
        description={isEdit ? 'Update rental agreement terms' : 'Create a rental agreement'}
        icon={FileText}
        actions={
          <>
            <Button variant="outline" leftIcon={ArrowLeft} onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" leftIcon={Save} loading={saving}>
              {isEdit ? 'Save changes' : 'Create contract'}
            </Button>
          </>
        }
      />

      <FormSection title="Contract information" description="Identify the agreement and its parties">
        <FormGrid columns={2}>
          <FormField label="Contract number" required error={errors.contractNumber} hint="e.g. CON-2026-0001">
            <TextInput value={values.contractNumber} onChange={(e) => setValue('contractNumber', e.target.value)} placeholder="e.g. CON-2026-0001" error={errors.contractNumber} />
          </FormField>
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
          <FormField label="Room" required error={errors.roomId}>
            <SearchableSelect
              value={values.roomId}
              onChange={(v) => setValue('roomId', v)}
              options={roomOptions}
              getOptionValue={(o) => o.id}
              getOptionLabel={(o) => o.name}
              placeholder={values.houseId ? 'Select room' : 'Select a house first'}
              disabled={!values.houseId}
              error={errors.roomId}
            />
          </FormField>
          <FormField label="Tenants" required error={errors.tenantIds}>
            <div className="flex flex-col gap-2">
              <SearchableSelect
                value={null}
                onChange={(v) => addTenant(v)}
                options={tenantOptions}
                getOptionValue={(o) => o.id}
                getOptionLabel={(o) => o.name}
                placeholder="Search and add tenant…"
                clearable={false}
              />
              {selectedTenants.length > 0 && (
                <ul className="flex flex-col gap-1.5">
                  {selectedTenants.map((t) => (
                    <li key={t.id} className="flex items-center gap-2.5 rounded-lg border border-edge bg-subtle/50 px-2.5 py-1.5">
                      <Avatar firstName={t.firstName} lastName={t.lastName} size="xs" />
                      <span className="min-w-0 flex-1 truncate text-sm text-ink">
                        {t.firstName} {t.lastName}
                        {values.primaryTenantId === t.id && (
                          <span className="ml-1.5 inline-flex items-center gap-1 text-xs text-warning-600 dark:text-warning-400">
                            <Star className="size-3 fill-current" aria-hidden="true" /> Primary
                          </span>
                        )}
                      </span>
                      {values.primaryTenantId !== t.id && (
                        <Button variant="ghost" size="sm" onClick={() => setValue('primaryTenantId', t.id)}>
                          Set primary
                        </Button>
                      )}
                      <button
                        type="button"
                        aria-label={`Remove ${t.firstName} ${t.lastName}`}
                        onClick={() => removeTenant(t.id)}
                        className="rounded p-1 text-ink-3 hover:bg-soft hover:text-ink"
                      >
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </FormField>
        </FormGrid>
      </FormSection>

      <FormSection title="Rental terms" description="Duration, pricing, and billing schedule">
        <FormGrid columns={2}>
          <FormField label="Start date" required error={errors.startDate}>
            <DateInput value={values.startDate} onChange={(e) => setValue('startDate', e.target.value)} error={errors.startDate} />
          </FormField>
          <FormField label="End date" required error={errors.endDate}>
            <DateInput value={values.endDate} onChange={(e) => setValue('endDate', e.target.value)} error={errors.endDate} />
          </FormField>
          <FormField label="Monthly rent" required error={errors.monthlyRent}>
            <CurrencyInput value={values.monthlyRent} onChange={(v) => setValue('monthlyRent', v)} placeholder="0.00" error={errors.monthlyRent} />
          </FormField>
          <FormField label="Security deposit" error={errors.securityDeposit}>
            <CurrencyInput value={values.securityDeposit} onChange={(v) => setValue('securityDeposit', v)} placeholder="0.00" error={errors.securityDeposit} />
          </FormField>
          <FormField label="Due day" required error={errors.dueDay} hint="Day of month rent is due (1–31)">
            <NumberInput value={values.dueDay} onChange={(v) => setValue('dueDay', v ?? 1)} min={1} max={31} decimal={false} error={errors.dueDay} />
          </FormField>
        </FormGrid>
      </FormSection>

      <FormSection title="Status & notes">
        <FormGrid columns={2}>
          <FormField label="Contract status" required>
            <Select value={values.status} onChange={(e) => setValue('status', e.target.value)} options={CONTRACT_STATUSES.map((s) => ({ value: s, label: s }))} />
          </FormField>
          <FormField label="Notes" className="sm:col-span-2">
            <Textarea value={values.notes} onChange={(e) => setValue('notes', e.target.value)} placeholder="Special terms, conditions, or reminders…" rows={4} />
          </FormField>
        </FormGrid>
      </FormSection>
    </form>
  )
}