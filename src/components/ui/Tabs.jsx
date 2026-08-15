import { useState } from 'react'
import { cn } from '../../lib/cn'

export function Tabs({ tabs, active, onChange, variant = 'underline', className }) {
  const [internal, setInternal] = useState(0)
  const current = active ?? internal

  function select(index) {
    if (onChange) {
      onChange(index)
    } else {
      setInternal(index)
    }
  }

  return (
    <div
      role="tablist"
      aria-label="Tabs"
      className={cn(
        variant === 'underline'
          ? 'flex gap-1 border-b border-edge'
          : 'inline-flex flex-wrap gap-1 rounded-lg bg-soft p-1',
        className,
      )}
    >
      {tabs.map((tab, index) => {
        const selected = index === current
        const Icon = tab.icon
        return (
          <button
            key={tab.id || tab.label}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`tabpanel-${index}`}
            onClick={() => select(index)}
            className={cn(
              'inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium transition-colors',
              variant === 'underline'
                ? cn(
                    'border-b-2 px-3 py-2 -mb-px',
                    selected
                      ? 'border-primary-600 text-primary-700 dark:border-primary-400 dark:text-primary-300'
                      : 'border-transparent text-ink-3 hover:border-edge-strong hover:text-ink-2',
                  )
                : cn(
                    'rounded-md px-3 py-1.5',
                    selected
                      ? 'bg-panel text-ink shadow-sm border border-edge'
                      : 'text-ink-3 hover:text-ink-2',
                  ),
            )}
          >
            {Icon && <Icon className="size-4" aria-hidden="true" />}
            {tab.label}
            {typeof tab.count === 'number' && (
              <span
                className={cn(
                  'rounded-full px-1.5 text-[11px] font-medium',
                  selected
                    ? 'bg-primary-100 text-primary-700 dark:bg-primary-500/20 dark:text-primary-300'
                    : 'bg-soft text-ink-3',
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export function TabPanel({ id, active, children, className }) {
  if (!active) return null
  return (
    <div id={`tabpanel-${id}`} role="tabpanel" tabIndex={0} className={cn('pt-4', className)}>
      {children}
    </div>
  )
}