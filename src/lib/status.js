export const STATUS_TONES = {
  neutral: 'neutral',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  info: 'info',
  primary: 'primary',
}

const config = {
  Active: { label: 'Active', tone: 'success' },
  active: { label: 'Active', tone: 'success' },
  Inactive: { label: 'Inactive', tone: 'neutral' },
  inactive: { label: 'Inactive', tone: 'neutral' },
  Suspended: { label: 'Suspended', tone: 'warning' },
  suspended: { label: 'Suspended', tone: 'warning' },
  Available: { label: 'Available', tone: 'success' },
  available: { label: 'Available', tone: 'success' },
  Occupied: { label: 'Occupied', tone: 'primary' },
  occupied: { label: 'Occupied', tone: 'primary' },
  Vacant: { label: 'Vacant', tone: 'neutral' },
  vacant: { label: 'Vacant', tone: 'neutral' },
  Maintenance: { label: 'Maintenance', tone: 'warning' },
  maintenance: { label: 'Maintenance', tone: 'warning' },
  Pending: { label: 'Pending', tone: 'warning' },
  pending: { label: 'Pending', tone: 'warning' },
  Partial: { label: 'Partial', tone: 'warning' },
  partial: { label: 'Partial', tone: 'warning' },
  Paid: { label: 'Paid', tone: 'success' },
  paid: { label: 'Paid', tone: 'success' },
  Overdue: { label: 'Overdue', tone: 'danger' },
  overdue: { label: 'Overdue', tone: 'danger' },
  Cancelled: { label: 'Cancelled', tone: 'neutral' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
  Completed: { label: 'Completed', tone: 'success' },
  completed: { label: 'Completed', tone: 'success' },
  Refunded: { label: 'Refunded', tone: 'info' },
  refunded: { label: 'Refunded', tone: 'info' },
  Reported: { label: 'Reported', tone: 'warning' },
  reported: { label: 'Reported', tone: 'warning' },
  Assigned: { label: 'Assigned', tone: 'info' },
  assigned: { label: 'Assigned', tone: 'info' },
  'In Progress': { label: 'In Progress', tone: 'primary' },
  'in progress': { label: 'In Progress', tone: 'primary' },
  Resolved: { label: 'Resolved', tone: 'success' },
  resolved: { label: 'Resolved', tone: 'success' },
  Draft: { label: 'Draft', tone: 'neutral' },
  draft: { label: 'Draft', tone: 'neutral' },
  Expired: { label: 'Expired', tone: 'neutral' },
  expired: { label: 'Expired', tone: 'neutral' },
  Renewed: { label: 'Renewed', tone: 'success' },
  renewed: { label: 'Renewed', tone: 'success' },
  Default: { label: 'Default', tone: 'primary' },
  system: { label: 'System', tone: 'info' },
  System: { label: 'System', tone: 'info' },
  Enabled: { label: 'Enabled', tone: 'success' },
  enabled: { label: 'Enabled', tone: 'success' },
  Disabled: { label: 'Disabled', tone: 'neutral' },
  disabled: { label: 'Disabled', tone: 'neutral' },
  Sent: { label: 'Sent', tone: 'info' },
  sent: { label: 'Sent', tone: 'info' },
  Read: { label: 'Read', tone: 'neutral' },
  read: { label: 'Read', tone: 'neutral' },
  Unread: { label: 'Unread', tone: 'primary' },
  unread: { label: 'Unread', tone: 'primary' },
  Delivered: { label: 'Delivered', tone: 'success' },
  delivered: { label: 'Delivered', tone: 'success' },
  Failed: { label: 'Failed', tone: 'danger' },
  failed: { label: 'Failed', tone: 'danger' },
  Success: { label: 'Success', tone: 'success' },
  success: { label: 'Success', tone: 'success' },
  Processing: { label: 'Processing', tone: 'info' },
  processing: { label: 'Processing', tone: 'info' },
  Valid: { label: 'Valid', tone: 'success' },
  valid: { label: 'Valid', tone: 'success' },
  'Expiring Soon': { label: 'Expiring Soon', tone: 'warning' },
  'expiring soon': { label: 'Expiring Soon', tone: 'warning' },
  Archived: { label: 'Archived', tone: 'neutral' },
  archived: { label: 'Archived', tone: 'neutral' },
  Primary: { label: 'Primary', tone: 'primary' },
  primary: { label: 'Primary', tone: 'primary' },
  Other: { label: 'Other', tone: 'neutral' },
  other: { label: 'Other', tone: 'neutral' },
  PaidInFull: { label: 'Paid', tone: 'success' },
  PartiallyPaid: { label: 'Partially Paid', tone: 'warning' },
  Unpaid: { label: 'Unpaid', tone: 'danger' },
}

export function getStatus(status) {
  if (status == null || status === '') return null
  if (config[status]) return config[status]
  return { label: status, tone: 'neutral' }
}

export const PRIORITY_CONFIG = {
  Low: { label: 'Low', tone: 'neutral' },
  low: { label: 'Low', tone: 'neutral' },
  Medium: { label: 'Medium', tone: 'info' },
  medium: { label: 'Medium', tone: 'info' },
  High: { label: 'High', tone: 'warning' },
  high: { label: 'High', tone: 'warning' },
  Urgent: { label: 'Urgent', tone: 'danger' },
  urgent: { label: 'Urgent', tone: 'danger' },
}

export function getPriority(priority) {
  if (priority == null) return null
  return PRIORITY_CONFIG[priority] || { label: priority, tone: 'neutral' }
}

export const GENDER_OPTIONS = ['Male', 'Female', 'Other']

export const DOC_STATUS_OPTIONS = ['Valid', 'Expired', 'Expiring Soon', 'Pending']

export const OCCUPATION_TYPES = ['Employed', 'Self-Employed', 'Student', 'Unemployed', 'Retired']

export const ID_TYPES = ['National ID', 'Passport', "Driver's License", 'Tax ID', 'Other']

export const CONTRACT_STATUSES = ['Active', 'Pending', 'Expired', 'Cancelled', 'Renewed']

export const INVOICE_STATUSES = ['Pending', 'Paid', 'Partially Paid', 'Overdue', 'Cancelled']

export const PAYMENT_STATUSES = ['Paid', 'Partial', 'Pending', 'Overdue', 'Cancelled', 'Refunded']

export const MAINTENANCE_STATUSES = ['Reported', 'Assigned', 'In Progress', 'Completed']

export const MAINTENANCE_FLOW = ['Reported', 'Assigned', 'In Progress', 'Completed']

export const MAINTENANCE_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent']

export const USER_STATUSES = ['Active', 'Invited', 'Suspended']

export const HOUSE_STATUSES = ['Active', 'Inactive']

export const ROOM_STATUSES = ['Available', 'Occupied', 'Maintenance', 'Vacant']

export const ENTITY_STATUSES = ['Active', 'Inactive']

export const METER_STATUSES = ['Active', 'Inactive']

export const UTILITY_UNITS = ['kWh', 'm³', 'L', 'kg']

export const EXPENSE_STATUSES = ['Pending', 'Paid', 'Cancelled']

export const REFUND_STATUSES = ['Pending', 'Processing', 'Completed', 'Failed']

export const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'card', label: 'Credit / Debit Card' },
  { value: 'mobile_money', label: 'Mobile Money' },
  { value: 'cheque', label: 'Cheque' },
]

export function getPaymentMethodLabel(value) {
  const found = PAYMENT_METHODS.find((m) => m.value === value)
  return found ? found.label : value || '—'
}