import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Users,
  Phone,
  Mail,
  MapPin,
  Pencil,
  Briefcase,
  FileText,
  Download,
  Eye,
  Plus,
  ShieldCheck,
  AlertTriangle,
  Star,
  UserPlus,
} from 'lucide-react'
import { api } from '../../services/api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useApp } from '../../context/AppContext'
import { PageHeader } from '../../components/layout/PageHeader'
import { Panel } from '../../components/ui/Panel'
import { Tabs, TabPanel } from '../../components/ui/Tabs'
import { StatusBadge, PriorityBadge } from '../../components/ui/StatusBadge'
import { Button } from '../../components/ui/Button'
import { Avatar } from '../../components/ui/Avatar'
import { DataTable } from '../../components/data/DataTable'
import { RowActions } from '../../components/data/RowActions'
import { Modal } from '../../components/ui/Modal'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { FormField } from '../../components/ui/FormField'
import { TextInput } from '../../components/ui/TextInput'
import { Select } from '../../components/ui/Select'
import { DateInput } from '../../components/ui/DateInput'
import { FileUpload } from '../../components/ui/FileUpload'
import { Switch } from '../../components/ui/Switch'
import { ErrorState } from '../../components/ui/ErrorState'
import { Skeleton } from '../../components/ui/Skeleton'
import { useForm } from '../../hooks/useForm'
import { formatPhone, formatDate, formatCurrency, formatAge, daysFromToday } from '../../lib/format'
import { DOC_STATUS_OPTIONS } from '../../lib/status'

const docTypeOptions = ['ID Card', "Driver's License", 'Passport', 'Rental Agreement', 'Employment Letter', 'Other']

function expiryTone(date) {
  const days = daysFromToday(date)
  if (days == null) return 'neutral'
  if (days < 0) return 'danger'
  if (days <= 60) return 'warning'
  return 'success'
}

function expiryLabel(date) {
  const days = daysFromToday(date)
  if (days == null) return '—'
  if (days < 0) return `Expired ${Math.abs(days)}d ago`
  if (days === 0) return 'Expires today'
  return `Expires in ${days}d`
}

export default function TenantDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useApp()
  const [tab, setTab] = useState(0)
  const [docModal, setDocModal] = useState(false)
  const [editingDoc, setEditingDoc] = useState(null)
  const [docDelete, setDocDelete] = useState(null)
  const [contactModal, setContactModal] = useState(false)
  const [editingContact, setEditingContact] = useState(null)
  const [contactDelete, setContactDelete] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const { data: tenant, loading, error } = useAsyncData(() => api.get('tenants', id), [id])
  const { data: documents, reload: reloadDocs } = useAsyncData(() => api.list('tenantDocuments'))
  const { data: contacts, reload: reloadContacts } = useAsyncData(() => api.list('emergencyContacts'))
  const { data: contracts } = useAsyncData(() => api.list('contracts'))
  const { data: payments } = useAsyncData(() => api.list('payments'))
  const { data: maintenance } = useAsyncData(() => api.list('maintenanceRequests'))
  const { data: houses } = useAsyncData(() => api.list('houses'))
  const { data: rooms } = useAsyncData(() => api.list('rooms'))

  const tenantDocs = useMemo(() => (documents || []).filter((d) => d.tenantId === id), [documents, id])
  const tenantContacts = useMemo(() => (contacts || []).filter((c) => c.tenantId === id), [contacts, id])
  const tenantContracts = useMemo(() => (contracts || []).filter((c) => c.tenantIds?.includes(id)), [contracts, id])
  const tenantPayments = useMemo(() => (payments || []).filter((p) => p.tenantId === id), [payments, id])
  const tenantMaintenance = useMemo(() => (maintenance || []).filter((m) => m.tenantId === id), [maintenance, id])
  const activeContract = tenantContracts.find((c) => c.status === 'Active')

  const docForm = useForm(
    { documentType: '', documentNumber: '', issuedDate: '', expiryDate: '', status: 'Valid', files: [] },
    (v) => {
      const errs = {}
      if (!v.documentType) errs.documentType = 'Select a document type'
      if (!v.documentNumber.trim()) errs.documentNumber = 'Document number is required'
      if (v.expiryDate && v.issuedDate && v.expiryDate < v.issuedDate) errs.expiryDate = 'Expiry cannot be before issue date'
      return errs
    },
  )

  const contactForm = useForm(
    { name: '', relationship: '', phone: '', address: '', isPrimary: false },
    (v) => {
      const errs = {}
      if (!v.name.trim()) errs.name = 'Name is required'
      if (!v.relationship.trim()) errs.relationship = 'Relationship is required'
      if (!v.phone.trim()) errs.phone = 'Phone is required'
      return errs
    },
  )

  function openDocModal(doc = null) {
    setEditingDoc(doc)
    docForm.reset(
      doc
        ? { documentType: doc.documentType, documentNumber: doc.documentNumber, issuedDate: doc.issuedDate, expiryDate: doc.expiryDate, status: doc.status, files: [] }
        : { documentType: '', documentNumber: '', issuedDate: '', expiryDate: '', status: 'Valid', files: [] },
    )
    setDocModal(true)
  }

  async function saveDocument(e) {
    e.preventDefault()
    if (!docForm.validate()) return
    setSaving(true)
    try {
      if (editingDoc) {
        await api.update('tenantDocuments', editingDoc.id, docForm.values)
        showToast({ title: 'Document updated', message: `${docForm.values.documentType} was saved.`, tone: 'success' })
      } else {
        await api.create('tenantDocuments', { ...docForm.values, tenantId: id })
        showToast({ title: 'Document added', message: `${docForm.values.documentType} was uploaded.`, tone: 'success' })
      }
      setDocModal(false)
      reloadDocs()
    } catch (err) {
      showToast({ title: 'Save failed', message: err.message, tone: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  async function deleteDocument() {
    if (!docDelete) return
    setDeleting(true)
    try {
      await api.remove('tenantDocuments', docDelete.id)
      showToast({ title: 'Document deleted', message: `${docDelete.documentNumber} was removed.`, tone: 'success' })
      setDocDelete(null)
      reloadDocs()
    } catch (err) {
      showToast({ title: 'Delete failed', message: err.message, tone: 'danger' })
    } finally {
      setDeleting(false)
    }
  }

  function openContactModal(contact = null) {
    setEditingContact(contact)
    contactForm.reset(
      contact
        ? { name: contact.name, relationship: contact.relationship, phone: contact.phone, address: contact.address || '', isPrimary: contact.isPrimary }
        : { name: '', relationship: '', phone: '', address: '', isPrimary: tenantContacts.length === 0 },
    )
    setContactModal(true)
  }

  async function saveContact(e) {
    e.preventDefault()
    if (!contactForm.validate()) return
    setSaving(true)
    try {
      const payload = { ...contactForm.values, tenantId: id }
      if (editingContact) {
        await api.update('emergencyContacts', editingContact.id, payload)
      } else {
        await api.create('emergencyContacts', payload)
      }
      if (payload.isPrimary) {
        for (const c of tenantContacts) {
          if (c.id !== editingContact?.id && c.isPrimary) {
            await api.update('emergencyContacts', c.id, { isPrimary: false })
          }
        }
      }
      showToast({ title: 'Emergency contact saved', message: `${payload.name} was saved.`, tone: 'success' })
      setContactModal(false)
      reloadContacts()
    } catch (err) {
      showToast({ title: 'Save failed', message: err.message, tone: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  async function setPrimary(contact) {
    for (const c of tenantContacts) {
      if (c.isPrimary && c.id !== contact.id) await api.update('emergencyContacts', c.id, { isPrimary: false })
    }
    await api.update('emergencyContacts', contact.id, { isPrimary: true })
    showToast({ title: 'Primary contact set', message: `${contact.name} is now the primary contact.`, tone: 'success' })
    reloadContacts()
  }

  async function deleteContact() {
    if (!contactDelete) return
    setDeleting(true)
    try {
      await api.remove('emergencyContacts', contactDelete.id)
      showToast({ title: 'Contact deleted', message: `${contactDelete.name} was removed.`, tone: 'success' })
      setContactDelete(null)
      reloadContacts()
    } catch (err) {
      showToast({ title: 'Delete failed', message: err.message, tone: 'danger' })
    } finally {
      setDeleting(false)
    }
  }

  if (error) {
    return <ErrorState type="notfound" title="Tenant not found" description={error.message} onRetry={() => navigate('/tenants')} />
  }

  if (loading || !tenant) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  const activityItems = [
    ...tenantPayments.map((p) => ({
      id: `p-${p.id}`,
      title: 'Payment recorded',
      description: `${p.paymentNumber} · ${formatCurrency(p.amount)} · ${p.paymentMethod}`,
      actor: 'System',
      createdAt: p.paidDate,
    })),
    ...tenantMaintenance.map((m) => ({
      id: `m-${m.id}`,
      title: 'Maintenance request',
      description: `${m.requestNumber} · ${m.title}`,
      actor: 'Front Desk',
      createdAt: m.reportedDate,
    })),
    ...tenantContracts.map((c) => ({
      id: `c-${c.id}`,
      title: 'Contract',
      description: `${c.contractNumber} · ${formatCurrency(c.monthlyRent)}/mo`,
      actor: 'Noah Wood',
      createdAt: c.createdAt,
    })),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={`${tenant.firstName} ${tenant.lastName}`}
        description={tenant.tenantCode}
        actions={
          <Button variant="outline" leftIcon={Pencil} onClick={() => navigate(`/tenants/${id}/edit`)}>
            Edit profile
          </Button>
        }
      />

      <Panel className="!p-0">
        <div className="flex flex-wrap items-center gap-4 px-4 py-4">
          <Avatar firstName={tenant.firstName} lastName={tenant.lastName} size="xl" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-ink">{tenant.firstName} {tenant.lastName}</h2>
              <StatusBadge status={tenant.status} />
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-2">
              <span className="inline-flex items-center gap-1.5"><Phone className="size-3.5 text-ink-3" aria-hidden="true" />{formatPhone(tenant.phone)}</span>
              <span className="inline-flex items-center gap-1.5"><Mail className="size-3.5 text-ink-3" aria-hidden="true" />{tenant.email}</span>
              <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5 text-ink-3" aria-hidden="true" />{tenant.address || 'No address on file'}</span>
              <span className="inline-flex items-center gap-1.5"><Briefcase className="size-3.5 text-ink-3" aria-hidden="true" />{tenant.occupation || tenant.occupationType || 'Occupation not set'}</span>
            </div>
          </div>
          <div className="ml-auto grid grid-cols-2 gap-6 text-right">
            <div>
              <p className="text-xs text-ink-3">Age</p>
              <p className="font-semibold text-ink tabular">{formatAge(tenant.dateOfBirth)}</p>
            </div>
            <div>
              <p className="text-xs text-ink-3">Active contract</p>
              <p className="font-semibold text-ink">{activeContract ? activeContract.contractNumber : 'None'}</p>
            </div>
          </div>
        </div>
      </Panel>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Panel title="Documents" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink tabular">{tenantDocs.length}</p>
        </Panel>
        <Panel title="Emergency contacts" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink tabular">{tenantContacts.length}</p>
        </Panel>
        <Panel title="Open maintenance" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink tabular">{tenantMaintenance.filter((m) => m.status !== 'Completed').length}</p>
        </Panel>
        <Panel title="Payments recorded" noPadding>
          <p className="px-4 pb-4 text-2xl font-semibold text-ink tabular">{tenantPayments.length}</p>
        </Panel>
      </div>

      <Tabs
        tabs={[
          { label: 'Overview' },
          { label: 'Personal information' },
          { label: 'Documents', count: tenantDocs.length },
          { label: 'Emergency contacts', count: tenantContacts.length },
          { label: 'Rental contracts', count: tenantContracts.length },
          { label: 'Payments', count: tenantPayments.length },
          { label: 'Maintenance', count: tenantMaintenance.length },
          { label: 'Activity' },
        ]}
        active={tab}
        onChange={setTab}
      />

      <TabPanel id={0} active={tab === 0}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Panel title="Employment">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-ink-3">Occupation type</dt>
                <dd className="font-medium text-ink">{tenant.occupationType || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-3">Occupation</dt>
                <dd className="font-medium text-ink">{tenant.occupation || '—'}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-ink-3">School / Company</dt>
                <dd className="font-medium text-ink">{tenant.schoolCompany || '—'}</dd>
              </div>
            </dl>
          </Panel>
          <Panel title="Identification">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-ink-3">ID type</dt>
                <dd className="font-medium text-ink">{tenant.idType || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-3">ID number</dt>
                <dd className="font-medium text-ink tabular">{tenant.idNumber || '—'}</dd>
              </div>
            </dl>
          </Panel>
        </div>
      </TabPanel>

      <TabPanel id={1} active={tab === 1}>
        <Panel>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 text-sm">
            <InfoRow label="First name" value={tenant.firstName} />
            <InfoRow label="Last name" value={tenant.lastName} />
            <InfoRow label="Gender" value={tenant.gender} />
            <InfoRow label="Date of birth" value={formatDate(tenant.dateOfBirth)} />
            <InfoRow label="Phone" value={formatPhone(tenant.phone)} />
            <InfoRow label="Email" value={tenant.email} />
            <InfoRow label="Address" value={tenant.address} />
            <InfoRow label="Tenant status" value={<StatusBadge status={tenant.status} size="sm" />} />
          </dl>
        </Panel>
      </TabPanel>

      <TabPanel id={2} active={tab === 2}>
        <Panel
          title="Tenant documents"
          description="Identification and supporting files"
          noPadding
          actions={
            <Button variant="primary" size="sm" leftIcon={Plus} onClick={() => openDocModal()}>
              Add document
            </Button>
          }
        >
          <DataTable
            columns={[
              {
                key: 'documentType',
                header: 'Document',
                sortable: true,
                render: (d) => (
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-soft text-ink-2">
                      <FileText className="size-4.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{d.documentType}</p>
                      <p className="truncate text-xs text-ink-3">{d.fileName}</p>
                    </div>
                  </div>
                ),
                searchValue: (d) => `${d.documentType} ${d.fileName} ${d.documentNumber}`,
              },
              { key: 'documentNumber', header: 'Number', sortable: true, render: (d) => <span className="text-ink-2 tabular">{d.documentNumber}</span> },
              {
                key: 'expiryDate',
                header: 'Expiry',
                sortable: true,
                render: (d) => (
                  <div>
                    <p className="text-ink-2">{formatDate(d.expiryDate)}</p>
                    <p className={`text-xs ${expiryTone(d.expiryDate) === 'danger' ? 'text-danger-600 dark:text-danger-400' : expiryTone(d.expiryDate) === 'warning' ? 'text-warning-600 dark:text-warning-400' : 'text-ink-3'}`}>
                      {expiryLabel(d.expiryDate)}
                    </p>
                  </div>
                ),
              },
              { key: 'status', header: 'Status', render: (d) => <StatusBadge status={d.status} /> },
            ]}
            data={tenantDocs}
            searchable
            searchPlaceholder="Search documents…"
            rowActions={(d) => (
              <RowActions
                extra={[
                  { label: 'View file', icon: Eye, onClick: () => showToast({ title: 'Opening file', message: `${d.fileName} is ready to view.`, tone: 'info' }) },
                  { label: 'Download', icon: Download, onClick: () => showToast({ title: 'Downloading', message: `${d.fileName} will download shortly.`, tone: 'info' }) },
                ]}
                onEdit={() => openDocModal(d)}
                onDelete={() => setDocDelete(d)}
              />
            )}
            emptyState={{
              icon: ShieldCheck,
              title: 'No documents yet',
              description: 'Upload identification and supporting documents for this tenant.',
              actionLabel: 'Add document',
              onAction: () => openDocModal(),
            }}
          />
        </Panel>
      </TabPanel>

      <TabPanel id={3} active={tab === 3}>
        <Panel
          title="Emergency contacts"
          description="People to reach in case of an emergency"
          noPadding
          actions={
            <Button variant="primary" size="sm" leftIcon={UserPlus} onClick={() => openContactModal()}>
              Add contact
            </Button>
          }
        >
          {tenantContacts.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-ink">No emergency contacts</p>
              <p className="mt-1 text-sm text-ink-3">Add at least one contact for this tenant.</p>
              <Button variant="outline" className="mt-4" leftIcon={UserPlus} onClick={() => openContactModal()}>
                Add contact
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-edge">
              {tenantContacts.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-info-50 text-info-600 dark:bg-info-500/15 dark:text-info-300">
                    <UserPlus className="size-4.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-sm font-medium text-ink">
                      {c.name}
                      {c.isPrimary && <Star className="size-3.5 fill-warning-400 text-warning-400" aria-label="Primary contact" />}
                    </p>
                    <p className="truncate text-xs text-ink-3">{c.relationship} · {formatPhone(c.phone)}</p>
                  </div>
                  {c.address && <span className="hidden text-xs text-ink-3 lg:block">{c.address}</span>}
                  <div className="flex items-center gap-1">
                    {!c.isPrimary && (
                      <Button variant="ghost" size="sm" onClick={() => setPrimary(c)}>
                        Set primary
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => openContactModal(c)}>
                      Edit
                    </Button>
                    <Button variant="ghost" size="sm" className="text-danger-600 hover:bg-danger-50 dark:text-danger-400" onClick={() => setContactDelete(c)}>
                      Delete
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </TabPanel>

      <TabPanel id={4} active={tab === 4}>
        <DataTable
          columns={[
            { key: 'contractNumber', header: 'Contract', sortable: true, render: (c) => <span className="font-medium text-ink">{c.contractNumber}</span> },
            { key: 'houseId', header: 'Property', render: (c) => <span className="text-ink-2">{houses?.find((h) => h.id === c.houseId)?.name || '—'}</span>, hideOnMobile: true },
            { key: 'roomId', header: 'Room', render: (c) => <span className="text-ink-2">{rooms?.find((r) => r.id === c.roomId)?.roomNumber || '—'}</span> },
            { key: 'startDate', header: 'Start', sortable: true, render: (c) => <span className="text-ink-2">{formatDate(c.startDate)}</span> },
            { key: 'endDate', header: 'End', sortable: true, render: (c) => <span className="text-ink-2">{formatDate(c.endDate)}</span> },
            { key: 'monthlyRent', header: 'Rent', align: 'right', sortable: true, render: (c) => <span className="tabular">{formatCurrency(c.monthlyRent)}</span> },
            { key: 'status', header: 'Status', render: (c) => <StatusBadge status={c.status} /> },
          ]}
          data={tenantContracts}
          onRowClick={(c) => navigate(`/rentals/contracts/${c.id}`)}
          emptyState={{ icon: FileText, title: 'No contracts', description: 'This tenant has no rental contracts yet.' }}
        />
      </TabPanel>

      <TabPanel id={5} active={tab === 5}>
        <DataTable
          columns={[
            { key: 'paymentNumber', header: 'Payment', sortable: true, render: (p) => <span className="font-medium text-ink">{p.paymentNumber}</span> },
            { key: 'invoiceId', header: 'Invoice', render: (p) => <span className="text-ink-2">{p.invoiceId || '—'}</span>, hideOnMobile: true },
            { key: 'paidDate', header: 'Paid date', sortable: true, render: (p) => <span className="text-ink-2">{formatDate(p.paidDate)}</span> },
            { key: 'paymentMethod', header: 'Method', render: (p) => <span className="text-ink-2 capitalize">{p.paymentMethod.replace('_', ' ')}</span> },
            { key: 'amount', header: 'Amount', align: 'right', sortable: true, render: (p) => <span className="tabular font-medium text-ink">{formatCurrency(p.amount)}</span> },
            { key: 'status', header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
          ]}
          data={tenantPayments}
          onRowClick={(p) => navigate(`/billing/payments/${p.id}`)}
          emptyState={{ icon: Users, title: 'No payments', description: 'No payments recorded for this tenant.' }}
        />
      </TabPanel>

      <TabPanel id={6} active={tab === 6}>
        <DataTable
          columns={[
            { key: 'requestNumber', header: 'Request', sortable: true, render: (m) => <span className="font-medium text-ink">{m.requestNumber}</span> },
            { key: 'title', header: 'Title', render: (m) => <span className="text-ink-2">{m.title}</span>, hideOnMobile: true },
            { key: 'reportedDate', header: 'Reported', sortable: true, render: (m) => <span className="text-ink-2">{formatDate(m.reportedDate)}</span> },
            { key: 'priority', header: 'Priority', render: (m) => <PriorityBadge priority={m.priority} /> },
            { key: 'status', header: 'Status', render: (m) => <StatusBadge status={m.status} /> },
          ]}
          data={tenantMaintenance}
          onRowClick={(m) => navigate(`/maintenance/requests/${m.id}`)}
          emptyState={{ icon: AlertTriangle, title: 'No maintenance', description: 'This tenant has not reported any maintenance issues.' }}
        />
      </TabPanel>

      <TabPanel id={7} active={tab === 7}>
        <Panel title="Activity timeline" description="Payments, maintenance, and contract events" noPadding>
          <div className="px-4 py-4">
            <ol className="flex flex-col gap-0">
              {activityItems.map((item) => (
                <li key={item.id} className="relative flex gap-3 pb-5 last:pb-0">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary-400" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink">{item.title}</p>
                    <p className="mt-0.5 text-xs text-ink-2">{item.description}</p>
                  </div>
                  <span className="shrink-0 text-xs text-ink-3">{formatDate(item.createdAt)}</span>
                </li>
              ))}
            </ol>
          </div>
        </Panel>
      </TabPanel>

      {/* Document modal */}
      <Modal
        open={docModal}
        onClose={() => setDocModal(false)}
        title={editingDoc ? 'Edit document' : 'Add document'}
        description="Document metadata and file"
        footer={
          <>
            <Button variant="outline" onClick={() => setDocModal(false)}>Cancel</Button>
            <Button variant="primary" onClick={saveDocument} loading={saving} leftIcon={FileText}>
              {editingDoc ? 'Save changes' : 'Add document'}
            </Button>
          </>
        }
      >
        <form onSubmit={saveDocument} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Document type" required error={docForm.errors.documentType}>
              <Select value={docForm.values.documentType} onChange={(e) => docForm.setValue('documentType', e.target.value)} options={docTypeOptions.map((d) => ({ value: d, label: d }))} error={docForm.errors.documentType} />
            </FormField>
            <FormField label="Document number" required error={docForm.errors.documentNumber}>
              <TextInput value={docForm.values.documentNumber} onChange={(e) => docForm.setValue('documentNumber', e.target.value)} placeholder="Reference number" error={docForm.errors.documentNumber} />
            </FormField>
            <FormField label="Issued date">
              <DateInput value={docForm.values.issuedDate} onChange={(e) => docForm.setValue('issuedDate', e.target.value)} />
            </FormField>
            <FormField label="Expiry date" error={docForm.errors.expiryDate}>
              <DateInput value={docForm.values.expiryDate} onChange={(e) => docForm.setValue('expiryDate', e.target.value)} error={docForm.errors.expiryDate} />
            </FormField>
          </div>
          <FormField label="Status" required>
            <Select value={docForm.values.status} onChange={(e) => docForm.setValue('status', e.target.value)} options={DOC_STATUS_OPTIONS.map((s) => ({ value: s, label: s }))} />
          </FormField>
          <FormField label="File" hint="Supported: PDF, JPG, PNG">
            <FileUpload
              value={docForm.values.files}
              onChange={(files) => docForm.setValue('files', files)}
              accept=".pdf,.jpg,.jpeg,.png"
              multiple={false}
            />
          </FormField>
        </form>
      </Modal>

      {/* Emergency contact modal */}
      <Modal
        open={contactModal}
        onClose={() => setContactModal(false)}
        title={editingContact ? 'Edit emergency contact' : 'Add emergency contact'}
        footer={
          <>
            <Button variant="outline" onClick={() => setContactModal(false)}>Cancel</Button>
            <Button variant="primary" onClick={saveContact} loading={saving} leftIcon={UserPlus}>
              {editingContact ? 'Save changes' : 'Add contact'}
            </Button>
          </>
        }
      >
        <form onSubmit={saveContact} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Name" required error={contactForm.errors.name}>
              <TextInput value={contactForm.values.name} onChange={(e) => contactForm.setValue('name', e.target.value)} placeholder="e.g. Rosa Torres" error={contactForm.errors.name} />
            </FormField>
            <FormField label="Relationship" required error={contactForm.errors.relationship}>
              <TextInput value={contactForm.values.relationship} onChange={(e) => contactForm.setValue('relationship', e.target.value)} placeholder="e.g. Mother" error={contactForm.errors.relationship} />
            </FormField>
            <FormField label="Phone" required error={contactForm.errors.phone}>
              <TextInput value={contactForm.values.phone} onChange={(e) => contactForm.setValue('phone', e.target.value)} placeholder="+1 555 014 3301" error={contactForm.errors.phone} />
            </FormField>
            <FormField label="Address">
              <TextInput value={contactForm.values.address} onChange={(e) => contactForm.setValue('address', e.target.value)} placeholder="Street address" />
            </FormField>
          </div>
          <FormField label="Primary contact" hint="Primary contacts are contacted first in emergencies">
            <Switch checked={contactForm.values.isPrimary} onChange={(v) => contactForm.setValue('isPrimary', v)} label="Primary contact" />
          </FormField>
        </form>
      </Modal>

      <ConfirmDialog
        open={docDelete != null}
        onClose={() => setDocDelete(null)}
        onConfirm={deleteDocument}
        loading={deleting}
        title="Delete document"
        message={`Remove ${docDelete?.documentType} (${docDelete?.documentNumber})? This cannot be undone.`}
      />
      <ConfirmDialog
        open={contactDelete != null}
        onClose={() => setContactDelete(null)}
        onConfirm={deleteContact}
        loading={deleting}
        title="Delete contact"
        message={`Remove ${contactDelete?.name} from emergency contacts?`}
      />
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div>
      <dt className="text-xs text-ink-3">{label}</dt>
      <dd className="mt-0.5 font-medium text-ink">{value || '—'}</dd>
    </div>
  )
}