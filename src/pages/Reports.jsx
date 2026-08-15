import { useState } from 'react'
import { BarChart3, Download, Eye, DoorOpen, Wallet, PieChart, Wrench, Zap } from 'lucide-react'
import { api } from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import { useApp } from '../context/AppContext'
import { PageHeader } from '../components/layout/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { DataTable } from '../components/data/DataTable'
import { StatusBadge } from '../components/ui/StatusBadge'
import { Skeleton } from '../components/ui/Skeleton'
import { formatCurrency, formatDate } from '../lib/format'

const REPORTS = [
  { id: 'occupancy', title: 'Occupancy report', description: 'Room and unit occupancy by house and room type.', icon: DoorOpen },
  { id: 'rent-collection', title: 'Rent collection', description: 'Paid, pending, and overdue invoice amounts.', icon: Wallet },
  { id: 'income-expenses', title: 'Income vs expenses', description: 'Cash flow between rent income and property spending.', icon: PieChart },
  { id: 'maintenance', title: 'Maintenance summary', description: 'Requests by status, priority, and cost.', icon: Wrench },
  { id: 'utilities', title: 'Utilities usage', description: 'Consumption and billing across utility types.', icon: Zap },
]

export default function Reports() {
  const { showToast } = useApp()
  const [active, setActive] = useState(null)

  const { data: summary, loading, error } = useAsyncData(() => api.dashboard())
  const { data: invoices } = useAsyncData(() => api.list('invoices'))
  const { data: houses } = useAsyncData(() => api.list('houses'))
  const { data: rooms } = useAsyncData(() => api.list('rooms'))
  const { data: tenants } = useAsyncData(() => api.list('tenants'))
  const { data: expenses } = useAsyncData(() => api.list('expenses'))
  const { data: requests } = useAsyncData(() => api.list('maintenanceRequests'))

  function download(report) {
    showToast({ title: 'Report ready', message: `${report.title} was generated and queued for download.`, tone: 'success' })
  }

  function reportContent(report) {
    if (report.id === 'occupancy') {
      const occupied = (rooms || []).filter((r) => r.status === 'Occupied').length
      return {
        title: 'Occupancy report',
        stats: [
          { label: 'Occupied rooms', value: `${occupied} / ${(rooms || []).length}` },
          { label: 'Active tenants', value: (tenants || []).filter((t) => t.status === 'Active').length },
          { label: 'Occupancy rate', value: `${rooms?.length ? Math.round((occupied / rooms.length) * 100) : 0}%` },
        ],
        table: null,
      }
    }
    if (report.id === 'rent-collection') {
      const paid = (invoices || []).filter((i) => i.status === 'Paid').reduce((s, i) => s + i.total, 0)
      const pending = (invoices || []).filter((i) => i.status === 'Pending').reduce((s, i) => s + i.total, 0)
      const overdue = (invoices || []).filter((i) => i.status === 'Overdue').reduce((s, i) => s + i.total, 0)
      return {
        title: 'Rent collection',
        stats: [
          { label: 'Collected', value: formatCurrency(paid) },
          { label: 'Pending', value: formatCurrency(pending) },
          { label: 'Overdue', value: formatCurrency(overdue) },
        ],
        table: {
          columns: [
            { key: 'invoiceNumber', header: 'Invoice', render: (i) => <span className="font-medium text-ink">{i.invoiceNumber}</span> },
            { key: 'total', header: 'Amount', align: 'right', render: (i) => <span className="tabular text-ink">{formatCurrency(i.total)}</span> },
            { key: 'dueDate', header: 'Due', render: (i) => <span className="text-ink-2">{formatDate(i.dueDate)}</span> },
            { key: 'status', header: 'Status', render: (i) => <StatusBadge status={i.status} /> },
          ],
          data: (invoices || []).filter((i) => i.status !== 'Paid'),
        },
      }
    }
    if (report.id === 'income-expenses') {
      const income = (invoices || []).filter((i) => i.status === 'Paid').reduce((s, i) => s + i.total, 0)
      const spending = (expenses || []).filter((x) => x.status !== 'Draft').reduce((s, x) => s + x.amount + (x.tax || 0), 0)
      return {
        title: 'Income vs expenses',
        stats: [
          { label: 'Rent income', value: formatCurrency(income) },
          { label: 'Expenses', value: formatCurrency(spending) },
          { label: 'Net', value: formatCurrency(income - spending) },
        ],
        table: {
          columns: [
            { key: 'payee', header: 'Expense', render: (x) => <span className="font-medium text-ink">{x.payee}</span> },
            { key: 'amount', header: 'Amount', align: 'right', render: (x) => <span className="tabular text-ink">{formatCurrency(x.amount + (x.tax || 0))}</span> },
            { key: 'date', header: 'Date', render: (x) => <span className="text-ink-2">{formatDate(x.date)}</span> },
            { key: 'status', header: 'Status', render: (x) => <StatusBadge status={x.status} /> },
          ],
          data: (expenses || []).filter((x) => x.status !== 'Draft'),
        },
      }
    }
    if (report.id === 'maintenance') {
      const open = (requests || []).filter((r) => r.status !== 'Completed')
      const totalCost = (requests || []).reduce((s, r) => s + (r.cost || 0), 0)
      return {
        title: 'Maintenance summary',
        stats: [
          { label: 'Open requests', value: open.length },
          { label: 'Completed', value: (requests || []).length - open.length },
          { label: 'Total cost', value: formatCurrency(totalCost) },
        ],
        table: {
          columns: [
            { key: 'title', header: 'Request', render: (r) => <span className="font-medium text-ink">{r.title}</span> },
            { key: 'priority', header: 'Priority', render: (r) => <span className="text-ink-2">{r.priority}</span> },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ],
          data: open,
        },
      }
    }
    return {
      title: 'Utilities usage',
      stats: [
        { label: 'Houses', value: (houses || []).length },
        { label: 'Rooms', value: (rooms || []).length },
        { label: 'Meters tracked', value: summary?.meters || 0 },
      ],
      table: null,
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Reports" description="Generated summaries of your portfolio" icon={BarChart3} />

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {REPORTS.map((report) => {
            const Icon = report.icon
            return (
              <Panel key={report.id} noPadding>
                <div className="flex flex-col gap-3 p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-500/15 dark:text-primary-300">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="font-semibold text-ink">{report.title}</h3>
                  </div>
                  <p className="text-sm text-ink-3">{report.description}</p>
                  <div className="mt-auto flex gap-2">
                    <Button variant="outline" size="sm" flex leftIcon={Eye} onClick={() => setActive(report.id)}>
                      View
                    </Button>
                    <Button variant="primary" size="sm" flex leftIcon={Download} onClick={() => download(report)}>
                      Download
                    </Button>
                  </div>
                </div>
              </Panel>
            )
          })}
        </div>
      )}

      <Modal
        open={active != null}
        onClose={() => setActive(null)}
        title={active ? reportContent(REPORTS.find((r) => r.id === active)).title : ''}
        className="!max-w-2xl"
        footer={
          <Button variant="outline" onClick={() => setActive(null)}>Close</Button>
        }
      >
        {active && (
          <div className="flex flex-col gap-4">
            {reportContent(REPORTS.find((r) => r.id === active)).stats && (
              <div className="grid grid-cols-3 gap-3">
                {reportContent(REPORTS.find((r) => r.id === active)).stats.map((s) => (
                  <div key={s.label} className="rounded-lg border border-edge bg-panel px-3 py-2.5">
                    <p className="text-xs text-ink-3">{s.label}</p>
                    <p className="mt-0.5 text-lg font-semibold text-ink">{s.value}</p>
                  </div>
                ))}
              </div>
            )}
            {reportContent(REPORTS.find((r) => r.id === active)).table && (
              <DataTable
                columns={reportContent(REPORTS.find((r) => r.id === active)).table.columns}
                data={reportContent(REPORTS.find((r) => r.id === active)).table.data}
                defaultPageSize={5}
              />
            )}
            {!reportContent(REPORTS.find((r) => r.id === active)).table && error && (
              <p className="text-sm text-ink-3">{error.message}</p>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}