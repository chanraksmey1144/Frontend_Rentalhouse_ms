import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Wrench, MessageSquare, Plus, CheckCircle2, ChevronRight, DollarSign } from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/layout/PageHeader'
import { Panel } from '../../components/ui/Panel'
import { StatusBadge, PriorityBadge } from '../../components/ui/StatusBadge'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Avatar } from '../../components/ui/Avatar'
import { Modal } from '../../components/ui/Modal'
import { FormField } from '../../components/ui/FormField'
import { TextInput } from '../../components/ui/TextInput'
import { NumberInput } from '../../components/ui/NumberInput'
import { Textarea } from '../../components/ui/Textarea'
import { Select } from '../../components/ui/Select'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { ErrorState } from '../../components/ui/ErrorState'
import { Skeleton } from '../../components/ui/Skeleton'
import { useForm } from '../../hooks/useForm'
import { formatDate, formatCurrency } from '../../lib/format'
import { MAINTENANCE_FLOW } from '../../lib/status'

export default function RequestDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useApp()
  const [commentOpen, setCommentOpen] = useState(false)
  const [costOpen, setCostOpen] = useState(false)
  const [confirmClose, setConfirmClose] = useState(false)
  const [saving, setSaving] = useState(false)
  const [transitioning, setTransitioning] = useState(false)

  const { data: request, loading, error, reload } = useAsyncData(() => api.get('maintenanceRequests', id), [id])
  const { data: houses } = useAsyncData(() => api.list('houses'))
  const { data: rooms } = useAsyncData(() => api.list('rooms'))
  const { data: tenants } = useAsyncData(() => api.list('tenants'))
  const { data: categories } = useAsyncData(() => api.list('maintenanceCategories'))
  const { data: users } = useAsyncData(() => api.list('users'))
  const { data: comments, reload: reloadComments } = useAsyncData(() => api.list('maintenanceComments'))
  const { data: costs, reload: reloadCosts } = useAsyncData(() => api.list('maintenanceCosts'))

  const house = (houses || []).find((h) => h.id === request?.houseId)
  const room = (rooms || []).find((r) => r.id === request?.roomId)
  const tenant = (tenants || []).find((t) => t.id === request?.tenantId)
  const category = (categories || []).find((c) => c.id === request?.categoryId)

  const requestComments = (comments || []).filter((c) => c.requestId === id).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
  const requestCosts = (costs || []).filter((c) => c.requestId === id)
  const totalCost = requestCosts.reduce((s, c) => s + (c.amount || 0), 0)

  const flowIndex = MAINTENANCE_FLOW.indexOf(request?.status)
  const nextStatus = flowIndex >= 0 && flowIndex < MAINTENANCE_FLOW.length - 1 ? MAINTENANCE_FLOW[flowIndex + 1] : null

  const commentForm = useForm({ comment: '' }, (v) => {
    const errs = {}
    if (!v.comment.trim()) errs.comment = 'Comment is required'
    return errs
  })

  const costForm = useForm({ item: '', amount: null, paidBy: '' }, (v) => {
    const errs = {}
    if (!v.item.trim()) errs.item = 'Item is required'
    if (v.amount == null || v.amount <= 0) errs.amount = 'Amount must be greater than 0'
    return errs
  })

  function openComment() {
    commentForm.reset({ comment: '' })
    setCommentOpen(true)
  }

  function openCost() {
    costForm.reset({ item: '', amount: null, paidBy: '' })
    setCostOpen(true)
  }

  async function submitComment(e) {
    e.preventDefault()
    if (!commentForm.validate()) return
    setSaving(true)
    try {
      await api.create('maintenanceComments', {
        requestId: id,
        comment: commentForm.values.comment,
        createdBy: 'Current user',
        createdAt: new Date().toISOString(),
      })
      showToast({ title: 'Comment added', tone: 'success' })
      setCommentOpen(false)
      reloadComments()
    } catch (err) {
      showToast({ title: 'Save failed', message: err.message, tone: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  async function submitCost(e) {
    e.preventDefault()
    if (!costForm.validate()) return
    setSaving(true)
    try {
      await api.create('maintenanceCosts', {
        requestId: id,
        item: costForm.values.item,
        amount: costForm.values.amount,
        paidBy: costForm.values.paidBy || 'Current user',
        date: new Date().toISOString().slice(0, 10),
      })
      showToast({ title: 'Cost added', message: `${formatCurrency(costForm.values.amount)} recorded.`, tone: 'success' })
      setCostOpen(false)
      reloadCosts()
    } catch (err) {
      showToast({ title: 'Save failed', message: err.message, tone: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  async function transition() {
    if (!nextStatus) return
    setTransitioning(true)
    try {
      await api.update('maintenanceRequests', id, {
        status: nextStatus,
        ...(nextStatus === 'Completed' ? { completedDate: new Date().toISOString().slice(0, 10) } : {}),
      })
      showToast({ title: 'Request updated', message: `Status changed to ${nextStatus}.`, tone: 'success' })
      setConfirmClose(false)
      reload()
    } catch (err) {
      showToast({ title: 'Update failed', message: err.message, tone: 'danger' })
    } finally {
      setTransitioning(false)
    }
  }

  if (error) {
    return <ErrorState type="notfound" title="Request not found" description={error.message} onRetry={() => navigate('/maintenance/requests')} />
  }

  if (loading || !request) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-44 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={request.title}
        description={`${request.requestNumber} · requested ${formatDate(request.requestedDate)}`}
        icon={Wrench}
        actions={
          <>
            {nextStatus && (
              <Button variant="primary" leftIcon={CheckCircle2} onClick={() => setConfirmClose(true)} loading={transitioning}>
                Mark {nextStatus}
              </Button>
            )}
            <Button variant="outline" onClick={() => navigate(`/maintenance/requests/${id}/edit`)}>
              Edit
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={request.status} />
        <PriorityBadge priority={request.priority} />
        {category && <Badge tone="neutral">{category.name}</Badge>}
        <div className="h-6 w-px bg-edge" aria-hidden="true" />
        <span className="text-sm text-ink-2">{house?.name || '—'}{room ? ` · Room ${room.roomNumber}` : ''}</span>
      </div>

      <Panel title="Progress" className="!p-4">
        <ol className="flex flex-col gap-1 sm:flex-row sm:items-center">
          {MAINTENANCE_FLOW.map((s, i) => {
            const done = i <= flowIndex
            const current = i === flowIndex
            return (
              <li key={s} className="flex items-center gap-1 sm:flex-1">
                <div className={`flex items-center gap-2 ${current ? 'text-primary-600 dark:text-primary-400' : done ? 'text-success-600 dark:text-success-400' : 'text-ink-3'}`}>
                  <span className={`flex size-6 items-center justify-center rounded-full text-xs ${done ? 'bg-success-500/15 text-success-600 dark:text-success-300' : 'bg-soft text-ink-3'}`}>
                    {done ? <CheckCircle2 className="size-3.5" aria-hidden="true" /> : i + 1}
                  </span>
                  <span className="text-xs font-medium">{s}</span>
                </div>
                {i < MAINTENANCE_FLOW.length - 1 && <ChevronRight className="mx-1 hidden size-3.5 text-ink-3 sm:block" aria-hidden="true" />}
              </li>
            )
          })}
        </ol>
      </Panel>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Panel title="Description">
            <p className="text-sm leading-relaxed text-ink-2">{request.description || 'No description provided.'}</p>
          </Panel>

          <Panel title="Costs" description="Parts and labour charged to this request" noPadding actions={<Button variant="outline" size="sm" leftIcon={Plus} onClick={openCost}>Add cost</Button>}>
            <ul className="divide-y divide-edge">
              {requestCosts.map((c) => (
                <li key={c.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-danger-50 text-danger-600 dark:bg-danger-500/15 dark:text-danger-300">
                    <DollarSign className="size-4.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink">{c.item}</p>
                    <p className="text-xs text-ink-3">Paid by {c.paidBy} · {formatDate(c.date)}</p>
                  </div>
                  <span className="tabular text-sm font-semibold text-ink">{formatCurrency(c.amount)}</span>
                </li>
              ))}
              {requestCosts.length === 0 && (
                <li className="px-4 py-8 text-center text-sm text-ink-3">No costs recorded for this request.</li>
              )}
            </ul>
            {requestCosts.length > 0 && (
              <div className="flex items-center justify-between border-t border-edge px-4 py-3">
                <span className="text-sm font-medium text-ink">Total cost</span>
                <span className="tabular text-base font-semibold text-ink">{formatCurrency(totalCost)}</span>
              </div>
            )}
          </Panel>

          <Panel
            title="Comments"
            description="Internal notes and updates"
            noPadding
            actions={<Button variant="outline" size="sm" leftIcon={MessageSquare} onClick={openComment}>Add comment</Button>}
          >
            <ul className="divide-y divide-edge">
              {requestComments.map((c) => (
                <li key={c.id} className="flex gap-3 px-4 py-3">
                  <Avatar firstName={c.createdBy} lastName="" size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-medium text-ink">{c.createdBy}</p>
                      <span className="text-xs text-ink-3">{formatDate(c.createdAt)}</span>
                    </div>
                    <p className="mt-0.5 text-sm text-ink-2">{c.comment}</p>
                  </div>
                </li>
              ))}
              {requestComments.length === 0 && (
                <li className="px-4 py-8 text-center text-sm text-ink-3">No comments yet.</li>
              )}
            </ul>
          </Panel>
        </div>

        <Panel title="Details" className="lg:self-start">
          <dl className="grid grid-cols-1 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-1">
            <div><dt className="text-xs text-ink-3">House</dt><dd className="font-medium text-ink">{house?.name || '—'}</dd></div>
            <div><dt className="text-xs text-ink-3">Room</dt><dd className="font-medium text-ink">{room ? `${room.roomNumber} — ${room.name}` : '—'}</dd></div>
            <div><dt className="text-xs text-ink-3">Category</dt><dd className="font-medium text-ink">{category?.name || '—'}</dd></div>
            <div><dt className="text-xs text-ink-3">Reported by</dt><dd className="font-medium text-ink">{tenant ? `${tenant.firstName} ${tenant.lastName}` : request.reportedByType || '—'}</dd></div>
            <div><dt className="text-xs text-ink-3">Requested</dt><dd className="font-medium text-ink">{formatDate(request.requestedDate)}</dd></div>
            <div><dt className="text-xs text-ink-3">Completed</dt><dd className="font-medium text-ink">{request.completedDate ? formatDate(request.completedDate) : '—'}</dd></div>
          </dl>
        </Panel>
      </div>

      <Modal
        open={commentOpen}
        onClose={() => setCommentOpen(false)}
        title="Add comment"
        footer={
          <>
            <Button variant="outline" onClick={() => setCommentOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={submitComment} loading={saving} leftIcon={MessageSquare}>Add comment</Button>
          </>
        }
      >
        <form onSubmit={submitComment} noValidate className="flex flex-col gap-4">
          <FormField label="Comment" required error={commentForm.errors.comment}>
            <Textarea value={commentForm.values.comment} onChange={(e) => commentForm.setValue('comment', e.target.value)} rows={3} placeholder="Add an update…" error={commentForm.errors.comment} />
          </FormField>
        </form>
      </Modal>

      <Modal
        open={costOpen}
        onClose={() => setCostOpen(false)}
        title="Add cost"
        description="Record parts or labour charged to this request"
        footer={
          <>
            <Button variant="outline" onClick={() => setCostOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={submitCost} loading={saving} leftIcon={Plus}>Add cost</Button>
          </>
        }
      >
        <form onSubmit={submitCost} noValidate className="flex flex-col gap-4">
          <FormField label="Item" required error={costForm.errors.item}>
            <TextInput value={costForm.values.item} onChange={(e) => costForm.setValue('item', e.target.value)} placeholder="e.g. Replacement tap" error={costForm.errors.item} />
          </FormField>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Amount" required error={costForm.errors.amount}>
              <NumberInput value={costForm.values.amount} onChange={(v) => costForm.setValue('amount', v)} min={0} step="0.01" placeholder="0.00" error={costForm.errors.amount} />
            </FormField>
            <FormField label="Paid by">
              <Select value={costForm.values.paidBy} onChange={(e) => costForm.setValue('paidBy', e.target.value)} options={(users || []).map((u) => ({ value: `${u.firstName} ${u.lastName}`, label: `${u.firstName} ${u.lastName}` }))} placeholder="Select user" />
            </FormField>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmClose}
        onClose={() => setConfirmClose(false)}
        onConfirm={transition}
        loading={transitioning}
        title={`Mark request ${nextStatus}?`}
        message={nextStatus === 'Completed' ? 'This will close the request and record the completion date.' : 'The request status will be updated.'}
        confirmLabel={`Mark ${nextStatus}`}
      />
    </div>
  )
}