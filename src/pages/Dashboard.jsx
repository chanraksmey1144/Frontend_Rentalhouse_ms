import { Link } from 'react-router-dom'
import {
  Building2,
  Home,
  Users,
  FileText,
  Banknote,
  AlertCircle,
  Wrench,
  DoorOpen,
  Receipt,
  ArrowRight,
  CalendarClock,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { api } from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import { PageHeader } from '../components/layout/PageHeader'
import { StatCard } from '../components/ui/StatCard'
import { Panel } from '../components/ui/Panel'
import { BarSeries, Donut, StackedBar } from '../components/charts/Charts'
import { StatusBadge } from '../components/ui/StatusBadge'
import { Avatar } from '../components/ui/Avatar'
import { ActivityFeed } from '../components/ui/Timeline'
import { StatSkeleton } from '../components/ui/Skeleton'
import { ErrorState } from '../components/ui/ErrorState'
import { Button } from '../components/ui/Button'
import { formatCurrency, formatDate, getPaymentMethodLabel } from '../lib/format'

const STATUS_COLORS = {
  Paid: '#10b981',
  Pending: '#f59e0b',
  Overdue: '#ef4444',
  'Partially Paid': '#6366f1',
  Cancelled: '#94a3b8',
}

export default function Dashboard() {
  const { organization } = useApp()
  const { data, loading, error, reload } = useAsyncData(() => api.dashboard())

  if (error) {
    return (
      <ErrorState title="Could not load dashboard" description={error.message} onRetry={reload} />
    )
  }

  const d = data || {}

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Dashboard"
        description={
          organization
            ? `Overview of ${organization.name}`
            : 'Rental operations overview'
        }
        actions={
          <Button variant="outline" leftIcon={Receipt}>
            <Link to="/reports" className="contents">
              View reports
            </Link>
          </Button>
        }
      />

      {loading ? (
        <StatSkeleton />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Occupancy rate"
              value={`${d.kpis?.occupancyRate ?? 0}%`}
              icon={Home}
              accent
              hint={`${d.kpis?.occupiedRooms ?? 0} of ${d.kpis?.totalRooms ?? 0} rooms occupied`}
            />
            <StatCard
              label="Monthly rental revenue"
              value={formatCurrency(d.kpis?.monthlyRent)}
              icon={Banknote}
              hint="Projected from active contracts"
            />
            <StatCard
              label="Outstanding invoices"
              value={formatCurrency(d.kpis?.outstanding)}
              icon={AlertCircle}
              hint="Pending, partial and overdue"
            />
            <StatCard
              label="Pending maintenance"
              value={d.kpis?.pendingMaintenance ?? 0}
              icon={Wrench}
              hint="Open requests needing attention"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total houses" value={d.kpis?.houses ?? 0} icon={Building2} hint="Active properties" />
            <StatCard label="Available rooms" value={d.kpis?.availableRooms ?? 0} icon={DoorOpen} hint="Ready to lease" />
            <StatCard label="Active tenants" value={d.kpis?.activeTenants ?? 0} icon={Users} />
            <StatCard label="Active contracts" value={d.kpis?.activeContracts ?? 0} icon={FileText} />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Panel
              title="Revenue trend"
              description="Collected rent — last 6 months"
              className="lg:col-span-2"
            >
              {loading ? (
                <div className="h-48 animate-pulse rounded-lg bg-soft" />
              ) : (
                <BarSeries
                  data={d.revenueByMonth || []}
                  valueFormatter={(v) => formatCurrency(v)}
                />
              )}
            </Panel>
            <Panel title="Room occupancy" description="Current distribution by status">
              <Donut
                centerValue={d.kpis?.occupancyRate ? `${d.kpis.occupancyRate}%` : '0%'}
                centerLabel="Occupied"
                segments={[
                  { label: 'Occupied', value: d.occupancy?.occupied ?? 0, color: '#4f46e5' },
                  { label: 'Available', value: d.occupancy?.available ?? 0, color: '#10b981' },
                  { label: 'Maintenance', value: d.occupancy?.maintenance ?? 0, color: '#f59e0b' },
                  { label: 'Vacant', value: d.occupancy?.vacant ?? 0, color: '#94a3b8' },
                ]}
              />
            </Panel>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Panel
              title="Upcoming rent"
              description="Invoices that need attention"
              actions={
                <Link
                  to="/billing/invoices"
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400"
                >
                  All invoices <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              }
              noPadding
            >
              <ul className="divide-y divide-edge">
                {(d.upcoming || []).map((inv) => (
                  <li key={inv.id}>
                    <Link
                      to={`/billing/invoices/${inv.id}`}
                      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-soft/70"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-soft text-ink-2">
                        <CalendarClock className="size-4.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">{inv.invoiceNumber}</p>
                        <p className="truncate text-xs text-ink-3">
                          Due {formatDate(inv.dueDate)} · {inv.contract?.contractNumber}
                        </p>
                      </div>
                      <StatusBadge status={inv.status} size="sm" />
                      <span className="w-24 text-right text-sm font-semibold text-ink tabular">
                        {formatCurrency(inv.total)}
                      </span>
                    </Link>
                  </li>
                ))}
                {(d.upcoming || []).length === 0 && (
                  <li className="px-4 py-8 text-center text-sm text-ink-3">No outstanding invoices</li>
                )}
              </ul>
            </Panel>

            <Panel
              title="Payment status"
              description="Invoice breakdown by status"
              noPadding
            >
              <div className="border-b border-edge px-4 py-4">
                <StackedBar
                  segments={(d.invoiceStatus || [])
                    .filter((s) => s.count > 0)
                    .map((s) => ({
                      label: s.status,
                      value: s.count,
                      color: STATUS_COLORS[s.status] || '#94a3b8',
                    }))}
                />
              </div>
              <ul className="divide-y divide-edge">
                {(d.invoiceStatus || [])
                  .filter((s) => s.count > 0)
                  .map((s) => (
                    <li key={s.status} className="flex items-center gap-3 px-4 py-2.5">
                      <StatusBadge status={s.status} size="sm" />
                      <span className="ml-auto text-sm text-ink-3">
                        {s.count} invoices
                      </span>
                      <span className="w-24 text-right text-sm font-medium text-ink tabular">
                        {formatCurrency(s.value)}
                      </span>
                    </li>
                  ))}
              </ul>
            </Panel>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Panel
              title="Recent payments"
              description="Latest recorded payments"
              actions={
                <Link
                  to="/billing/payments"
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400"
                >
                  All payments <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              }
              noPadding
            >
              <ul className="divide-y divide-edge">
                {(d.recentPayments || []).map((p) => (
                  <li key={p.id}>
                    <Link
                      to={`/billing/payments/${p.id}`}
                      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-soft/70"
                    >
                      <Avatar firstName={p.tenant?.firstName} lastName={p.tenant?.lastName} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">
                          {p.tenant ? `${p.tenant.firstName} ${p.tenant.lastName}` : 'Unknown tenant'}
                        </p>
                        <p className="truncate text-xs text-ink-3">
                          {getPaymentMethodLabel(p.paymentMethod)} · {p.paymentNumber}
                        </p>
                      </div>
                      <StatusBadge status={p.status} size="sm" />
                      <span className="w-24 text-right text-sm font-semibold text-ink tabular">
                        {formatCurrency(p.amount)}
                      </span>
                    </Link>
                  </li>
                ))}
                {(d.recentPayments || []).length === 0 && (
                  <li className="px-4 py-8 text-center text-sm text-ink-3">No payments recorded yet</li>
                )}
              </ul>
            </Panel>

            <Panel
              title="Recent maintenance"
              description="Latest maintenance requests"
              actions={
                <Link
                  to="/maintenance/requests"
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400"
                >
                  All requests <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              }
              noPadding
            >
              <ul className="divide-y divide-edge">
                {(d.recentMaintenance || []).map((m) => (
                  <li key={m.id}>
                    <Link
                      to={`/maintenance/requests/${m.id}`}
                      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-soft/70"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-soft text-ink-2">
                        <Wrench className="size-4.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">{m.title}</p>
                        <p className="truncate text-xs text-ink-3">
                          {m.house?.name} · {m.category?.name}
                        </p>
                      </div>
                      <StatusBadge status={m.status} size="sm" />
                      <span className="text-xs text-ink-3">{formatDate(m.reportedDate)}</span>
                    </Link>
                  </li>
                ))}
                {(d.recentMaintenance || []).length === 0 && (
                  <li className="px-4 py-8 text-center text-sm text-ink-3">No maintenance requests</li>
                )}
              </ul>
            </Panel>
          </div>

          <Panel title="Recent activity" description="Latest actions across the organization" noPadding>
            <div className="px-4 py-2">
              <ActivityFeed items={d.activity || []} />
            </div>
          </Panel>
        </>
      )}
    </div>
  )
}