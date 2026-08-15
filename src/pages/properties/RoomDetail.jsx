import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { DoorOpen, MapPin, Pencil, FileText, Gauge, Check, Plus } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { PageHeader } from '../../components/layout/PageHeader'
import { Panel } from '../../components/ui/Panel'
import { Tabs, TabPanel } from '../../components/ui/Tabs'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { DataTable } from '../../components/data/DataTable'
import { ErrorState } from '../../components/ui/ErrorState'
import { Skeleton } from '../../components/ui/Skeleton'
import { formatCurrency, formatDate } from '../../lib/format'

export default function RoomDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [tab, setTab] = useState(0)

  const { data: room, loading, error } = useAsyncData(() => api.get('rooms', id), [id])
  const { data: houses } = useAsyncData(() => api.list('houses'))
  const { data: roomTypes } = useAsyncData(() => api.list('roomTypes'))
  const { data: amenities } = useAsyncData(() => api.list('amenities'))
  const { data: contracts } = useAsyncData(() => api.list('contracts'))
  const { data: meters } = useAsyncData(() => api.list('meters'))

  const house = (houses || []).find((h) => h.id === room?.houseId)
  const type = (roomTypes || []).find((t) => t.id === room?.roomTypeId)
  const roomAmenities = useMemo(
    () => (amenities || []).filter((a) => room?.amenityIds?.includes(a.id)),
    [amenities, room],
  )
  const roomContracts = useMemo(() => (contracts || []).filter((c) => c.roomId === id), [contracts, id])
  const roomMeters = useMemo(() => (meters || []).filter((m) => m.roomId === id), [meters, id])
  const activeContract = roomContracts.find((c) => c.status === 'Active')

  if (error) {
    return <ErrorState type="notfound" title="Room not found" description={error.message} onRetry={() => navigate('/properties/rooms')} />
  }

  if (loading || !room) {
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
        title={`Room ${room.roomNumber}`}
        description={room.name || `${type?.name || 'Room'} · ${house?.name || ''}`}
        icon={DoorOpen}
        actions={
          <>
            <Button variant="outline" leftIcon={Pencil} onClick={() => navigate(`/properties/rooms/${id}/edit`)}>
              Edit
            </Button>
            <Button
              variant="primary"
              leftIcon={Plus}
              onClick={() => navigate(`/rentals/contracts/new?house=${room.houseId}&room=${id}`)}
            >
              Create contract
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Panel title="Monthly rent" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink tabular">{formatCurrency(room.monthlyRent)}</p>
        </Panel>
        <Panel title="Security deposit" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink tabular">{formatCurrency(room.securityDeposit)}</p>
        </Panel>
        <Panel title="Floor" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink tabular">{room.floor}</p>
        </Panel>
        <Panel title="Capacity" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink tabular">{room.capacity}</p>
        </Panel>
      </div>

      <Panel className="!p-0">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4">
          <StatusBadge status={room.status} />
          <div className="h-6 w-px bg-edge" aria-hidden="true" />
          <div className="flex items-center gap-2 text-sm text-ink-2">
            <MapPin className="size-4 text-ink-3" aria-hidden="true" />
            {house?.name} · {house?.address}
          </div>
          {type && (
            <>
              <div className="h-6 w-px bg-edge" aria-hidden="true" />
              <Badge tone="neutral">{type.name}</Badge>
            </>
          )}
          {activeContract && (
            <>
              <div className="h-6 w-px bg-edge" aria-hidden="true" />
              <Link to={`/rentals/contracts/${activeContract.id}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:underline dark:text-primary-400">
                <FileText className="size-4" aria-hidden="true" />
                {activeContract.contractNumber}
              </Link>
            </>
          )}
        </div>
      </Panel>

      <Tabs
        tabs={[
          { label: 'Overview' },
          { label: 'Amenities', count: roomAmenities.length },
          { label: 'Contracts', count: roomContracts.length },
          { label: 'Meters', count: roomMeters.length },
        ]}
        active={tab}
        onChange={setTab}
      />

      <TabPanel id={0} active={tab === 0}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Panel title="Room details">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-ink-3">House</dt>
                <dd className="font-medium text-ink">{house?.name || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-3">Room type</dt>
                <dd className="font-medium text-ink">{type?.name || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-3">Status</dt>
                <dd><StatusBadge status={room.status} size="sm" /></dd>
              </div>
              <div>
                <dt className="text-xs text-ink-3">Amenities</dt>
                <dd className="font-medium text-ink">{roomAmenities.length}</dd>
              </div>
            </dl>
            {room.description && (
              <div className="mt-4 border-t border-edge pt-3">
                <p className="text-xs font-medium uppercase tracking-wide text-ink-3">Description</p>
                <p className="mt-1 text-sm text-ink-2">{room.description}</p>
              </div>
            )}
          </Panel>
          <Panel title="Amenities" noPadding>
            <ul className="flex flex-wrap gap-2 px-4 py-3">
              {roomAmenities.map((a) => (
                <li key={a.id}>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-edge bg-soft px-2.5 py-1 text-xs font-medium text-ink-2">
                    <Check className="size-3.5 text-success-500" aria-hidden="true" />
                    {a.name}
                  </span>
                </li>
              ))}
              {roomAmenities.length === 0 && (
                <li className="w-full py-6 text-center text-sm text-ink-3">No amenities selected for this room.</li>
              )}
            </ul>
          </Panel>
        </div>
      </TabPanel>

      <TabPanel id={1} active={tab === 1}>
        <Panel>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {roomAmenities.map((a) => (
              <li key={a.id} className="flex items-center gap-2 rounded-lg border border-edge px-3 py-2 text-sm text-ink-2">
                <Check className="size-4 text-success-500" aria-hidden="true" />
                {a.name}
                <span className="ml-auto text-xs text-ink-3">{a.code}</span>
              </li>
            ))}
            {roomAmenities.length === 0 && (
              <li className="col-span-full py-6 text-center text-sm text-ink-3">No amenities configured.</li>
            )}
          </ul>
        </Panel>
      </TabPanel>

      <TabPanel id={2} active={tab === 2}>
        <DataTable
          columns={[
            { key: 'contractNumber', header: 'Contract', sortable: true, render: (c) => <span className="font-medium text-ink">{c.contractNumber}</span> },
            { key: 'startDate', header: 'Start', sortable: true, render: (c) => <span className="text-ink-2">{formatDate(c.startDate)}</span> },
            { key: 'endDate', header: 'End', sortable: true, render: (c) => <span className="text-ink-2">{formatDate(c.endDate)}</span> },
            { key: 'monthlyRent', header: 'Rent', align: 'right', sortable: true, render: (c) => <span className="tabular">{formatCurrency(c.monthlyRent)}</span> },
            { key: 'status', header: 'Status', render: (c) => <StatusBadge status={c.status} /> },
          ]}
          data={roomContracts}
          onRowClick={(c) => navigate(`/rentals/contracts/${c.id}`)}
          emptyState={{
            icon: FileText,
            title: 'No contracts for this room',
            description: 'Create a contract to lease this room.',
            actionLabel: 'Create contract',
            onAction: () => navigate(`/rentals/contracts/new?room=${id}`),
          }}
        />
      </TabPanel>

      <TabPanel id={3} active={tab === 3}>
        <DataTable
          columns={[
            { key: 'meterNumber', header: 'Meter', sortable: true, render: (m) => <span className="font-medium text-ink">{m.meterNumber}</span> },
            { key: 'utilityTypeId', header: 'Utility', render: (m) => <span className="text-ink-2">{m.utilityTypeId === 'ut_1' ? 'Electricity' : m.utilityTypeId === 'ut_2' ? 'Water' : 'Gas'}</span> },
            { key: 'installedDate', header: 'Installed', sortable: true, render: (m) => <span className="text-ink-2">{formatDate(m.installedDate)}</span> },
            { key: 'status', header: 'Status', render: (m) => <StatusBadge status={m.status} /> },
          ]}
          data={roomMeters}
          onRowClick={(m) => navigate(`/utilities/meters/${m.id}`)}
          emptyState={{ icon: Gauge, title: 'No meters', description: 'No utility meters assigned to this room.' }}
        />
      </TabPanel>
    </div>
  )
}