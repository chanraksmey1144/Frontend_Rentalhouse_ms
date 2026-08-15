import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Building2,
  DoorOpen,
  MapPin,
  Pencil,
  Plus,
  Receipt,
  Banknote,
  Wrench,
  Gauge,
  Users,
  Hash,
  Package,
} from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { PageHeader } from '../../components/layout/PageHeader'
import { Panel } from '../../components/ui/Panel'
import { Tabs, TabPanel } from '../../components/ui/Tabs'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { DataTable } from '../../components/data/DataTable'
import { RowActions } from '../../components/data/RowActions'
import { ErrorState } from '../../components/ui/ErrorState'
import { Skeleton } from '../../components/ui/Skeleton'
import { ProgressBar } from '../../components/ui/Tooltip'
import { formatCurrency, formatDate } from '../../lib/format'

export default function HouseDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [tab, setTab] = useState(0)

  const { data: house, loading, error } = useAsyncData(() => api.get('houses', id), [id])
  const { data: rooms } = useAsyncData(() => api.list('rooms'), [])
  const { data: invoices } = useAsyncData(() => api.list('invoices'), [])
  const { data: expenses } = useAsyncData(() => api.list('expenses'), [])
  const { data: maintenance } = useAsyncData(() => api.list('maintenanceRequests'), [])
  const { data: meters } = useAsyncData(() => api.list('meters'), [])
  const { data: brands } = useAsyncData(() => api.list('brands'), [])

  const houseRooms = useMemo(() => (rooms || []).filter((r) => r.houseId === id), [rooms, id])
  const houseInvoices = useMemo(() => (invoices || []).filter((i) => i.houseId === id), [invoices, id])
  const houseExpenses = useMemo(() => (expenses || []).filter((e) => e.houseId === id), [expenses, id])
  const houseMaintenance = useMemo(() => (maintenance || []).filter((m) => m.houseId === id), [maintenance, id])
  const houseMeters = useMemo(() => (meters || []).filter((m) => m.houseId === id), [meters, id])
  const brand = (brands || []).find((b) => b.id === house?.brandId)

  const occupancyRate = house ? Math.round((house.availableRooms / Math.max(house.totalRooms, 1)) * 100) : 0

  if (error) {
    return (
      <ErrorState
        type="notfound"
        title="House not found"
        description={error.message}
        onRetry={() => navigate('/properties/houses')}
      />
    )
  }

  if (loading || !house) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  const roomColumns = [
    { key: 'roomNumber', header: 'Room', sortable: true, render: (r) => <span className="font-medium text-ink">{r.roomNumber}</span> },
    { key: 'name', header: 'Name', sortable: true, render: (r) => <span className="text-ink-2">{r.name}</span> },
    { key: 'floor', header: 'Floor', sortable: true },
    {
      key: 'monthlyRent',
      header: 'Monthly rent',
      sortable: true,
      align: 'right',
      render: (r) => <span className="tabular">{formatCurrency(r.monthlyRent)}</span>,
    },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ]

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={house.name}
        description={`${house.code} · ${house.city}, ${house.state}`}
        icon={Building2}
        actions={
          <>
            <Button variant="outline" leftIcon={Pencil} onClick={() => navigate(`/properties/houses/${id}/edit`)}>
              Edit
            </Button>
            <Button variant="primary" leftIcon={Plus} onClick={() => navigate(`/properties/rooms/new?house=${id}`)}>
              Add room
            </Button>
          </>
        }
      />

      <Panel className="!p-0">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4">
          <span className="text-xs font-medium uppercase tracking-wide text-ink-3">Status</span>
          <StatusBadge status={house.status} />
          <div className="h-6 w-px bg-edge" aria-hidden="true" />
          <div className="flex items-center gap-2 text-sm text-ink-2">
            <MapPin className="size-4 text-ink-3" aria-hidden="true" />
            {house.address}, {house.city}, {house.state} {house.postalCode}, {house.country}
          </div>
          {brand && (
            <>
              <div className="h-6 w-px bg-edge" aria-hidden="true" />
              <Badge tone="neutral">{brand.name} brand</Badge>
            </>
          )}
        </div>
      </Panel>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Panel title="Total rooms" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink tabular">{house.totalRooms}</p>
        </Panel>
        <Panel title="Available rooms" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-success-600 tabular dark:text-success-400">{house.availableRooms}</p>
        </Panel>
        <Panel title="Occupancy" noPadding>
          <div className="flex flex-col gap-1.5 px-4 pb-4">
            <p className="text-2xl font-semibold text-ink tabular">{100 - occupancyRate}%</p>
            <ProgressBar value={100 - occupancyRate} tone="success" size="sm" />
          </div>
        </Panel>
        <Panel title="Utility meters" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink tabular">{houseMeters.length}</p>
        </Panel>
      </div>

      <Tabs
        tabs={[
          { label: 'Overview' },
          { label: 'Rooms', count: houseRooms.length },
          { label: 'Invoices', count: houseInvoices.length },
          { label: 'Expenses', count: houseExpenses.length },
          { label: 'Maintenance', count: houseMaintenance.length },
          { label: 'Meters', count: houseMeters.length },
        ]}
        active={tab}
        onChange={setTab}
      />

      <TabPanel id={0} active={tab === 0}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Panel title="Property details">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <InfoItem icon={Hash} label="House code" value={house.code} />
              <InfoItem icon={Building2} label="Brand" value={brand?.name || '—'} />
              <InfoItem icon={MapPin} label="Coordinates" value={house.latitude && house.longitude ? `${house.latitude}, ${house.longitude}` : '—'} />
              <InfoItem icon={Package} label="Postal code" value={house.postalCode || '—'} />
            </dl>
            {house.description && (
              <div className="mt-4 border-t border-edge pt-3">
                <p className="text-xs font-medium uppercase tracking-wide text-ink-3">Description</p>
                <p className="mt-1 text-sm text-ink-2">{house.description}</p>
              </div>
            )}
          </Panel>
          <Panel title="Quick actions">
            <ul className="flex flex-col gap-2 text-sm">
              <QuickLink to={`/properties/rooms/new?house=${id}`} icon={DoorOpen} label="Add a room to this house" />
              <QuickLink to={`/rentals/contracts/new?house=${id}`} icon={Users} label="Create a rental contract" />
              <QuickLink to={`/billing/invoices?house=${id}`} icon={Receipt} label="Review house invoices" />
              <QuickLink to={`/expenses/new?house=${id}`} icon={Banknote} label="Record an expense" />
              <QuickLink to={`/maintenance/requests/new?house=${id}`} icon={Wrench} label="Report maintenance" />
            </ul>
          </Panel>
        </div>
      </TabPanel>

      <TabPanel id={1} active={tab === 1}>
        <DataTable
          columns={roomColumns}
          data={houseRooms}
          searchable
          searchPlaceholder="Search rooms…"
          onRowClick={(r) => navigate(`/properties/rooms/${r.id}`)}
          rowActions={(r) => (
            <RowActions onView={() => navigate(`/properties/rooms/${r.id}`)} onEdit={() => navigate(`/properties/rooms/${r.id}/edit`)} />
          )}
          emptyState={{
            icon: DoorOpen,
            title: 'No rooms in this house',
            description: 'Add rooms to start leasing this property.',
            actionLabel: 'Add room',
            onAction: () => navigate(`/properties/rooms/new?house=${id}`),
          }}
        />
      </TabPanel>

      <TabPanel id={2} active={tab === 2}>
        <DataTable
          columns={[
            { key: 'invoiceNumber', header: 'Invoice', sortable: true, render: (i) => <span className="font-medium text-ink">{i.invoiceNumber}</span> },
            { key: 'billingPeriodEnd', header: 'Period', sortable: true, render: (i) => <span className="text-ink-2">{formatDate(i.billingPeriodStart)} – {formatDate(i.billingPeriodEnd)}</span> },
            { key: 'dueDate', header: 'Due date', sortable: true, render: (i) => <span className="text-ink-2">{formatDate(i.dueDate)}</span> },
            { key: 'total', header: 'Total', align: 'right', sortable: true, render: (i) => <span className="tabular">{formatCurrency(i.total)}</span> },
            { key: 'status', header: 'Status', render: (i) => <StatusBadge status={i.status} /> },
          ]}
          data={houseInvoices}
          onRowClick={(i) => navigate(`/billing/invoices/${i.id}`)}
          emptyState={{ icon: Receipt, title: 'No invoices', description: 'No invoices have been generated for this house yet.' }}
        />
      </TabPanel>

      <TabPanel id={3} active={tab === 3}>
        <DataTable
          columns={[
            { key: 'expenseNumber', header: 'Reference', sortable: true, render: (e) => <span className="font-medium text-ink">{e.expenseNumber}</span> },
            { key: 'description', header: 'Description', render: (e) => <span className="text-ink-2">{e.description}</span>, hideOnMobile: true },
            { key: 'expenseDate', header: 'Date', sortable: true, render: (e) => <span className="text-ink-2">{formatDate(e.expenseDate)}</span> },
            { key: 'amount', header: 'Amount', align: 'right', sortable: true, render: (e) => <span className="tabular font-medium text-ink">{formatCurrency(e.amount)}</span> },
            { key: 'status', header: 'Status', render: (e) => <StatusBadge status={e.status} /> },
          ]}
          data={houseExpenses}
          onRowClick={() => navigate('/expenses')}
          emptyState={{ icon: Banknote, title: 'No expenses', description: 'No expenses recorded for this house.' }}
        />
      </TabPanel>

      <TabPanel id={4} active={tab === 4}>
        <DataTable
          columns={[
            { key: 'requestNumber', header: 'Request', sortable: true, render: (m) => <span className="font-medium text-ink">{m.requestNumber}</span> },
            { key: 'title', header: 'Title', render: (m) => <span className="text-ink-2">{m.title}</span>, hideOnMobile: true },
            { key: 'reportedDate', header: 'Reported', sortable: true, render: (m) => <span className="text-ink-2">{formatDate(m.reportedDate)}</span> },
            { key: 'priority', header: 'Priority', render: (m) => <StatusBadge status={m.priority} /> },
            { key: 'status', header: 'Status', render: (m) => <StatusBadge status={m.status} /> },
          ]}
          data={houseMaintenance}
          onRowClick={(m) => navigate(`/maintenance/requests/${m.id}`)}
          emptyState={{ icon: Wrench, title: 'No maintenance requests', description: 'No requests reported for this house.' }}
        />
      </TabPanel>

      <TabPanel id={5} active={tab === 5}>
        <DataTable
          columns={[
            { key: 'meterNumber', header: 'Meter', sortable: true, render: (m) => <span className="font-medium text-ink">{m.meterNumber}</span> },
            { key: 'roomId', header: 'Room', render: (m) => <span className="text-ink-2">{rooms?.find((r) => r.id === m.roomId)?.roomNumber || '—'}</span> },
            { key: 'utilityTypeId', header: 'Utility', render: (m) => <span className="text-ink-2">{m.utilityTypeId === 'ut_1' ? 'Electricity' : m.utilityTypeId === 'ut_2' ? 'Water' : 'Gas'}</span> },
            { key: 'installedDate', header: 'Installed', sortable: true, render: (m) => <span className="text-ink-2">{formatDate(m.installedDate)}</span> },
            { key: 'status', header: 'Status', render: (m) => <StatusBadge status={m.status} /> },
          ]}
          data={houseMeters}
          onRowClick={(m) => navigate(`/utilities/meters/${m.id}`)}
          emptyState={{ icon: Gauge, title: 'No meters', description: 'No utility meters configured for this house.' }}
        />
      </TabPanel>
    </div>
  )
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="flex items-center gap-1.5 text-xs text-ink-3">
        <Icon className="size-3.5" aria-hidden="true" />
        {label}
      </dt>
      <dd className="text-sm font-medium text-ink">{value || '—'}</dd>
    </div>
  )
}

function QuickLink({ to, icon: Icon, label }) {
  return (
    <li>
      <Link
        to={to}
        className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-ink-2 transition-colors hover:bg-soft hover:text-ink"
      >
        <Icon className="size-4 text-ink-3" aria-hidden="true" />
        {label}
      </Link>
    </li>
  )
}