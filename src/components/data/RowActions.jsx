import { Eye, Pencil, Trash2 } from 'lucide-react'
import { Dropdown } from '../ui/Dropdown'

export function RowActions({ onView, onEdit, onDelete, extra = [], deleteLabel = 'Delete' }) {
  const items = [
    ...(onView
      ? [{ label: 'View', icon: Eye, onClick: onView }]
      : []),
    ...(onEdit
      ? [{ label: 'Edit', icon: Pencil, onClick: onEdit }]
      : []),
    ...extra,
  ]
  if (onDelete) {
    items.push({ divider: true })
    items.push({ label: deleteLabel, icon: Trash2, danger: true, onClick: onDelete })
  }
  if (items.length === 0) return null
  return <Dropdown items={items} />
}