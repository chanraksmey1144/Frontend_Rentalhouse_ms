import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Gauge, Pencil, Plus, ClipboardList } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/layout/PageHeader'
import { Panel } from '../../components/ui/Panel'
import { Tabs, TabPanel } from '../../components/ui/Tabs'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { DataTable } from '../../components/data/DataTable'
import { Modal } from '../../components/ui/Modal'
import { FormField } from '../../components/ui/FormField'
import { NumberInput } from '../../components/ui/NumberInput'
import { DateInput } from '../../components/ui/DateInput'
import { ErrorState } from '../../components/ui/ErrorState'
import { Skeleton } from '../../components/ui/Skeleton'
import { useForm } from '../../hooks/useForm'
import { formatDate, formatNumber } from '../../lib/format'

export default function MeterDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useApp()
  const [tab, setTab] = useState(0)
  const [readingOpen, setReadingOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const { data: meter, loading, error } = useAsyncData(() => api.get('meters', id), [id])
  const { data: houses } = useAsyncData(() => api.list('houses'))
  const { data: rooms } = useAsyncData(() => api.list('rooms'))
  const { data: utilityTypes } = useAsyncData(() => api.list('utilityTypes'))
  const { data: readings, loading: readingsLoading, error: readingsError, reload } = useAsyncData(() => api.list('readings'))

  const house = (houses || []).find((h) => h.id === meter?.houseId)
  const room = (rooms || []).find((r) => r.id === meter?.roomId)
  const type = (utilityTypes || []).find((t) => t.id === meter?.utilityTypeId)

  const meterReadings = useMemo(
    () => (readings || []).filter((r) => r.meterId === id).sort((a, b) => new Date(b.readingDate) - new Date(a.readingDate)),
    [readings, id],
  )
  const latest = meterReadings[0]

  const readingForm = useForm(
    { currentReading: null, readingDate: new Date().toISOString().slice(0, 10), note: '' },
    (v) => {
      const errs = {}
      if (v.currentReading == null || v.currentReading < 0) errs.currentReading = 'Enter a valid current reading'
      if (latest && v.currentReading != null && v.currentReading < latest.currentReading) {
        errs.currentReading = `Cannot be lower than the previous reading (${formatNumber(latest.currentReading)})`
      }
      if (!v.readingDate) errs.readingDate = 'Required'
      return errs
    },
  )

  function openReading() {
    readingForm.reset({ currentReading: latest?.currentReading ?? null, readingDate: new Date().toISOString().slice(0, 10), note: '' })
    setReadingOpen(true)
  }

  async function submitReading(e) {
    e.preventDefault()
    if (!readingForm.validate()) return
    setSaving(true)
    try {
      const current = readingForm.values.currentReading
      const usage = latest ? current - latest.currentReading : 0
      await api.create('readings', {
        meterId: id,
        previousReading: latest?.currentReading ?? 0,
        currentReading: current,
        usage: Math.max(0, usage),
        readingDate: readingForm.values.readingDate,
        note: readingForm.values.note || null,
      })
      showToast({ title: 'Reading recorded', message: `Usage of ${formatNumber(Math.max(0, usage))} ${type?.unit || ''} recorded.`, tone: 'success' })
      setReadingOpen(false)
      reload()
    } catch (err) {
      showToast({ title: 'Save failed', message: err.message, tone: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  if (error) {
    return <ErrorState type="notfound" title="Meter not found" description={error.message} onRetry={() => navigate('/utilities/meters')} />
  }

  if (loading || !meter) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={meter.meterNumber}
        description={type?.name || 'Utility meter'}
        icon={Gauge}
        actions={
          <>
            <Button variant="outline" leftIcon={Pencil} onClick={() => navigate(`/utilities/meters/${id}/edit`)}>
              Edit
            </Button>
            <Button variant="primary" leftIcon={Plus} onClick={openReading}>
              Record reading
            </Button>
          </>
        }
      />

      <Panel className="!p-0">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4">
          <StatusBadge status={meter.status} />
          <div className="h-6 w-px bg-edge" aria-hidden="true" />
          <span className="text-sm text-ink-2">{house?.name || '—'}</span>
          {room && (
            <>
              <div className="h-6 w-px bg-edge" aria-hidden="true" />
              <Badge tone="neutral">Room {room.roomNumber}</Badge>
            </>
          )}
          <div className="h-6 w-px bg-edge" aria-hidden="true" />
          <span className="text-sm text-ink-2">Installed {formatDate(meter.installedDate)}</span>
        </div>
      </Panel>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Panel title="Last reading" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink tabular">{latest ? formatNumber(latest.currentReading) : '—'}</p>
        </Panel>
        <Panel title="Last usage" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink tabular">{latest ? formatNumber(latest.usage) : '—'} <span className="text-sm text-ink-3">{type?.unit || ''}</span></p>
        </Panel>
        <Panel title="Readings recorded" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink tabular">{meterReadings.length}</p>
        </Panel>
        <Panel title="Last reading date" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink">{latest ? formatDate(latest.readingDate) : '—'}</p>
        </Panel>
      </div>

      <Tabs tabs={[{ label: 'Readings', count: meterReadings.length }, { label: 'Details' }]} active={tab} onChange={setTab} />

      <TabPanel id={0} active={tab === 0}>
        <DataTable
          columns={[
            { key: 'readingDate', header: 'Reading date', sortable: true, render: (r) => <span className="font-medium text-ink">{formatDate(r.readingDate)}</span> },
            { key: 'previousReading', header: 'Previous', align: 'right', sortable: true, render: (r) => <span className="text-ink-2 tabular">{formatNumber(r.previousReading)}</span> },
            { key: 'currentReading', header: 'Current', align: 'right', sortable: true, render: (r) => <span className="text-ink-2 tabular">{formatNumber(r.currentReading)}</span> },
            { key: 'usage', header: `Usage (${type?.unit || ''})`, align: 'right', sortable: true, render: (r) => <span className="tabular font-semibold text-primary-600 dark:text-primary-400">{formatNumber(r.usage)}</span> },
            { key: 'note', header: 'Note', render: (r) => <span className="text-ink-3">{r.note || '—'}</span>, hideOnMobile: true },
          ]}
          data={meterReadings}
          loading={readingsLoading}
          error={readingsError}
          onRetry={reload}
          headerActions={
            <Button variant="outline" size="sm" leftIcon={Plus} onClick={openReading}>
              Record reading
            </Button>
          }
          rowActions={() => null}
          emptyState={{ icon: ClipboardList, title: 'No readings yet', description: 'Record the first reading for this meter.', actionLabel: 'Record reading', onAction: openReading }}
        />
      </TabPanel>

      <TabPanel id={1} active={tab === 1}>
        <Panel title="Meter details">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-3">
            <div><dt className="text-xs text-ink-3">House</dt><dd className="font-medium text-ink">{house?.name || '—'}</dd></div>
            <div><dt className="text-xs text-ink-3">Room</dt><dd className="font-medium text-ink">{room ? `${room.roomNumber} — ${room.name}` : 'Building-wide'}</dd></div>
            <div><dt className="text-xs text-ink-3">Utility type</dt><dd className="font-medium text-ink">{type?.name || '—'}</dd></div>
            <div><dt className="text-xs text-ink-3">Unit</dt><dd className="font-medium text-ink">{type?.unit || '—'}</dd></div>
            <div><dt className="text-xs text-ink-3">Installed</dt><dd className="font-medium text-ink">{formatDate(meter.installedDate)}</dd></div>
            <div><dt className="text-xs text-ink-3">Status</dt><dd><StatusBadge status={meter.status} size="sm" /></dd></div>
          </dl>
        </Panel>
      </TabPanel>

      <Modal
        open={readingOpen}
        onClose={() => setReadingOpen(false)}
        title="Record reading"
        description={latest ? `Previous reading: ${formatNumber(latest.currentReading)}` : 'First reading for this meter'}
        footer={
          <>
            <Button variant="outline" onClick={() => setReadingOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={submitReading} loading={saving} leftIcon={ClipboardList}>Save reading</Button>
          </>
        }
      >
        <form onSubmit={submitReading} noValidate className="flex flex-col gap-4">
          <FormField
            label="Current reading"
            required
            error={readingForm.errors.currentReading}
            hint={`Usage will be calculated as current − previous (${latest ? formatNumber(latest.currentReading) : 0}).`}
          >
            <NumberInput value={readingForm.values.currentReading} onChange={(v) => readingForm.setValue('currentReading', v)} min={latest?.currentReading ?? 0} error={readingForm.errors.currentReading} />
          </FormField>
          <FormField label="Reading date" required error={readingForm.errors.readingDate}>
            <DateInput value={readingForm.values.readingDate} onChange={(e) => readingForm.setValue('readingDate', e.target.value)} error={readingForm.errors.readingDate} />
          </FormField>
          <FormField label="Note">
            <input
              type="text"
              value={readingForm.values.note}
              onChange={(e) => readingForm.setValue('note', e.target.value)}
              placeholder="Optional note"
              className="h-9 w-full rounded-lg border border-edge-strong bg-panel px-3 text-sm text-ink placeholder:text-ink-3 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </FormField>
        </form>
      </Modal>
    </div>
  )
}