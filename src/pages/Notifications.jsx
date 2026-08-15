import { useMemo, useState } from 'react'
import { Bell, CheckCheck, BellOff } from 'lucide-react'
import { api } from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import { useApp } from '../context/AppContext'
import { PageHeader } from '../components/layout/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Tabs } from '../components/ui/Tabs'
import { Skeleton } from '../components/ui/Skeleton'
import { formatRelative } from '../lib/format'

const typeTone = {
  info: 'info',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
}

export default function Notifications() {
  const { showToast } = useApp()
  const { data, loading, reload } = useAsyncData(() => api.list('notifications'))
  const [tab, setTab] = useState(0)
  const [busy, setBusy] = useState(false)

  const sorted = useMemo(
    () => (data || []).slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [data],
  )
  const unreadCount = (data || []).filter((n) => !n.isRead).length
  const visible = tab === 0 ? sorted : tab === 1 ? sorted.filter((n) => !n.isRead) : sorted.filter((n) => n.isRead)

  async function markAllRead() {
    setBusy(true)
    try {
      for (const n of sorted.filter((x) => !x.isRead)) {
        await api.update('notifications', n.id, { isRead: true })
      }
      showToast({ title: 'All marked as read', tone: 'success' })
      reload()
    } catch (err) {
      showToast({ title: 'Update failed', message: err.message, tone: 'danger' })
    } finally {
      setBusy(false)
    }
  }

  async function toggleRead(n) {
    await api.update('notifications', n.id, { isRead: !n.isRead })
    reload()
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Notifications"
        description={`${unreadCount} unread`}
        icon={Bell}
        actions={
          <Button variant="outline" leftIcon={CheckCheck} onClick={markAllRead} loading={busy} disabled={unreadCount === 0}>
            Mark all as read
          </Button>
        }
      />

      <Tabs
        tabs={[
          { label: 'All', count: sorted.length },
          { label: 'Unread', count: unreadCount },
          { label: 'Read' },
        ]}
        active={tab}
        onChange={setTab}
      />

      {loading ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : (
        <Panel noPadding>
          <ul className="divide-y divide-edge">
            {visible.map((n) => (
              <li
                key={n.id}
                className={`flex cursor-pointer gap-3 px-4 py-3 hover:bg-soft/50 ${n.isRead ? 'opacity-70' : ''}`}
                onClick={() => toggleRead(n)}
              >
                <span className={`mt-1.5 size-2 shrink-0 rounded-full ${n.isRead ? 'bg-soft' : 'bg-primary-500'}`} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className={`truncate text-sm ${n.isRead ? 'font-normal text-ink-2' : 'font-semibold text-ink'}`}>{n.title}</p>
                    {n.type && <Badge tone={typeTone[n.type] || 'neutral'}>{n.type}</Badge>}
                  </div>
                  <p className="mt-0.5 truncate text-sm text-ink-3">{n.message}</p>
                </div>
                <span className="shrink-0 text-xs text-ink-3">{formatRelative(n.createdAt)}</span>
              </li>
            ))}
            {visible.length === 0 && (
              <li className="flex flex-col items-center gap-2 px-4 py-12 text-center">
                <BellOff className="size-6 text-ink-3" aria-hidden="true" />
                <p className="text-sm text-ink-3">You're all caught up.</p>
              </li>
            )}
          </ul>
        </Panel>
      )}
    </div>
  )
}