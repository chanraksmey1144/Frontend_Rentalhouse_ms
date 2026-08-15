import { cn } from '../../lib/cn'
import { initials } from '../../lib/format'

const sizes = {
  xs: 'size-6 text-[10px]',
  sm: 'size-7 text-xs',
  md: 'size-9 text-sm',
  lg: 'size-12 text-base',
  xl: 'size-16 text-xl',
}

const tones = [
  'bg-primary-100 text-primary-700 dark:bg-primary-500/20 dark:text-primary-300',
  'bg-info-100 text-info-700 dark:bg-info-500/20 dark:text-info-300',
  'bg-success-100 text-success-700 dark:bg-success-500/20 dark:text-success-300',
  'bg-warning-100 text-warning-700 dark:bg-warning-500/20 dark:text-warning-300',
  'bg-danger-100 text-danger-700 dark:bg-danger-500/20 dark:text-danger-300',
]

function toneIndex(str) {
  let hash = 0
  for (let i = 0; i < str.length; i += 1) hash = (hash * 31 + str.charCodeAt(i)) % 997
  return hash % tones.length
}

export function Avatar({ name, firstName, lastName, src, size = 'md', className }) {
  const displayName = name || `${firstName || ''} ${lastName || ''}`.trim()
  const tone = tones[toneIndex(displayName || '?')]
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold',
        sizes[size],
        src ? '' : tone,
        className,
      )}
      aria-hidden="true"
    >
      {src ? <img src={src} alt="" className="size-full object-cover" /> : initials(firstName, lastName)}
    </span>
  )
}

export function AvatarStack({ items = [], max = 3, size = 'sm' }) {
  const visible = items.slice(0, max)
  const extra = items.length - max
  return (
    <span className="flex -space-x-1.5">
      {visible.map((item, i) => (
        <span key={i} className="rounded-full ring-2 ring-panel">
          <Avatar {...item} size={size} />
        </span>
      ))}
      {extra > 0 && (
        <span className={cn('inline-flex items-center justify-center rounded-full bg-soft font-medium text-ink-2 ring-2 ring-panel', sizes[size])}>
          +{extra}
        </span>
      )}
    </span>
  )
}