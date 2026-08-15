import { useEffect, useState } from 'react'
import { Settings, Building2, Sun, Moon, Monitor, Save, UserRound } from 'lucide-react'
import { api } from '../services/api'
import { useApp } from '../context/AppContext'
import { PageHeader } from '../components/layout/PageHeader'
import { FormSection, FormGrid } from '../components/ui/Panel'
import { FormField } from '../components/ui/FormField'
import { TextInput } from '../components/ui/TextInput'
import { Select } from '../components/ui/Select'
import { Switch } from '../components/ui/Switch'
import { Button } from '../components/ui/Button'
import { Avatar } from '../components/ui/Avatar'
import { useForm } from '../hooks/useForm'

const CURRENCIES = ['USD', 'EUR', 'GBP', 'KES', 'NGN', 'ZAR', 'GHS']
const TIMEZONES = ['America/New_York', 'Europe/London', 'Europe/Berlin', 'Africa/Nairobi', 'Africa/Lagos', 'Asia/Dubai', 'Asia/Singapore']

const THEME_OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

export default function SettingsPage() {
  const { organization, currentUser, theme, setTheme, sidebarCollapsed, setSidebarCollapsed, showToast } = useApp()
  const [saving, setSaving] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)

  const orgForm = useForm(
    { name: '', email: '', phone: '', address: '', currency: 'USD', timezone: 'America/New_York' },
    (v) => {
      const errs = {}
      if (!v.name.trim()) errs.name = 'Name is required'
      if (!v.email.trim()) errs.email = 'Email is required'
      return errs
    },
  )

  const profileForm = useForm(
    { firstName: '', lastName: '', email: '', phone: '' },
    (v) => {
      const errs = {}
      if (!v.firstName.trim()) errs.firstName = 'First name is required'
      if (!v.lastName.trim()) errs.lastName = 'Last name is required'
      if (!v.email.trim()) errs.email = 'Email is required'
      return errs
    },
  )

  useEffect(() => {
    if (organization) {
      orgForm.reset({
        name: organization.name || '',
        email: organization.email || '',
        phone: organization.phone || '',
        address: organization.address || '',
        currency: organization.currency || 'USD',
        timezone: organization.timezone || 'America/New_York',
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organization])

  useEffect(() => {
    if (currentUser) {
      profileForm.reset({
        firstName: currentUser.firstName || '',
        lastName: currentUser.lastName || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser])

  async function saveOrganization(e) {
    e.preventDefault()
    if (!orgForm.validate()) return
    setSaving(true)
    try {
      await api.update('organizations', organization?.id, orgForm.values)
      showToast({ title: 'Settings saved', message: 'Organization details were updated.', tone: 'success' })
    } catch (err) {
      showToast({ title: 'Save failed', message: err.message, tone: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  async function saveProfile(e) {
    e.preventDefault()
    if (!profileForm.validate()) return
    setSavingProfile(true)
    try {
      await api.update('users', currentUser?.id, profileForm.values)
      showToast({ title: 'Profile saved', message: 'Your details were updated.', tone: 'success' })
    } catch (err) {
      showToast({ title: 'Save failed', message: err.message, tone: 'danger' })
    } finally {
      setSavingProfile(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Settings" description="Organization, profile, and workspace preferences" icon={Settings} />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
        <FormSection title="Organization" description="How your company appears across the workspace" className="lg:col-span-2">
          <form onSubmit={saveOrganization} noValidate className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-500/15 dark:text-primary-300">
                <Building2 className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-semibold text-ink">{organization?.name || '—'}</p>
                <p className="text-xs text-ink-3">Workspace settings</p>
              </div>
            </div>
            <FormGrid columns={2}>
              <FormField label="Organization name" required error={orgForm.errors.name}>
                <TextInput value={orgForm.values.name} onChange={(e) => orgForm.setValue('name', e.target.value)} error={orgForm.errors.name} />
              </FormField>
              <FormField label="Contact email" required error={orgForm.errors.email}>
                <TextInput type="email" value={orgForm.values.email} onChange={(e) => orgForm.setValue('email', e.target.value)} error={orgForm.errors.email} />
              </FormField>
              <FormField label="Phone">
                <TextInput value={orgForm.values.phone} onChange={(e) => orgForm.setValue('phone', e.target.value)} />
              </FormField>
              <FormField label="Address">
                <TextInput value={orgForm.values.address} onChange={(e) => orgForm.setValue('address', e.target.value)} />
              </FormField>
              <FormField label="Currency" required>
                <Select value={orgForm.values.currency} onChange={(e) => orgForm.setValue('currency', e.target.value)} options={CURRENCIES.map((c) => ({ value: c, label: c }))} />
              </FormField>
              <FormField label="Timezone" required>
                <Select value={orgForm.values.timezone} onChange={(e) => orgForm.setValue('timezone', e.target.value)} options={TIMEZONES.map((t) => ({ value: t, label: t }))} />
              </FormField>
            </FormGrid>
            <div className="flex justify-end">
              <Button variant="primary" leftIcon={Save} onClick={saveOrganization} loading={saving}>Save organization</Button>
            </div>
          </form>
        </FormSection>

        <div className="flex flex-col gap-4">
          <FormSection title="Appearance" description="Tune the workspace to your taste">
            <div className="flex flex-col gap-4">
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-3">Theme</p>
                <div className="grid grid-cols-3 gap-2">
                  {THEME_OPTIONS.map((opt) => {
                    const Icon = opt.icon
                    const selected = theme === opt.value
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setTheme(opt.value)}
                        className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-sm font-medium transition-colors ${
                          selected
                            ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300'
                            : 'border-edge bg-panel text-ink-2 hover:border-edge-strong'
                        }`}
                      >
                        <Icon className="size-4.5" aria-hidden="true" />
                        {opt.label}
                      </button>
                    )
                  })}
                </div>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-edge px-3.5 py-3">
                <div>
                  <p className="text-sm font-medium text-ink">Compact sidebar</p>
                  <p className="text-xs text-ink-3">Collapse the sidebar to icons only</p>
                </div>
                <Switch checked={sidebarCollapsed} onChange={setSidebarCollapsed} />
              </div>
            </div>
          </FormSection>

          <FormSection title="Profile" description="Your account details">
            <form onSubmit={saveProfile} noValidate className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <Avatar firstName={currentUser?.firstName} lastName={currentUser?.lastName} size="lg" />
                <div>
                  <p className="font-semibold text-ink">{currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : '—'}</p>
                  <p className="text-xs text-ink-3 flex items-center gap-1"><UserRound className="size-3" aria-hidden="true" /> {currentUser?.roleId || 'Member'}</p>
                </div>
              </div>
              <FormGrid columns={2}>
                <FormField label="First name" required error={profileForm.errors.firstName}>
                  <TextInput value={profileForm.values.firstName} onChange={(e) => profileForm.setValue('firstName', e.target.value)} error={profileForm.errors.firstName} />
                </FormField>
                <FormField label="Last name" required error={profileForm.errors.lastName}>
                  <TextInput value={profileForm.values.lastName} onChange={(e) => profileForm.setValue('lastName', e.target.value)} error={profileForm.errors.lastName} />
                </FormField>
                <FormField label="Email" required error={profileForm.errors.email}>
                  <TextInput type="email" value={profileForm.values.email} onChange={(e) => profileForm.setValue('email', e.target.value)} error={profileForm.errors.email} />
                </FormField>
                <FormField label="Phone">
                  <TextInput value={profileForm.values.phone} onChange={(e) => profileForm.setValue('phone', e.target.value)} />
                </FormField>
              </FormGrid>
              <div className="flex justify-end">
                <Button variant="primary" leftIcon={Save} onClick={saveProfile} loading={savingProfile}>Save profile</Button>
              </div>
            </form>
          </FormSection>
        </div>
      </div>
    </div>
  )
}