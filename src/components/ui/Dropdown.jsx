import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/cn'
import { useClickOutside } from '../../hooks/useClickOutside'

export function Dropdown({
  trigger,
  triggerClassName: _triggerClassName,
  items = [],
  align = 'end',
  width = 'w-52',
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  useClickOutside(containerRef, () => setOpen(false))

  return (
    <div ref={containerRef} className="relative inline-block">
      {trigger ? (
        <div onClick={() => setOpen((o) => !o)}>{trigger}</div>
      ) : null}
      {open &&
        createPortal(
          <div
            role="menu"
            className={cn(
              'absolute z-50 mt-1.5 overflow-hidden rounded-lg border border-edge-strong bg-panel py-1 shadow-popover animate-panel-in',
              width,
              align === 'end' ? 'right-0' : 'left-0',
            )}
            style={{
              top: containerRef.current?.getBoundingClientRect().bottom ?? 0,
              right: align === 'end' && containerRef.current
                ? window.innerWidth - containerRef.current.getBoundingClientRect().right
                : undefined,
            }}
          >
            {items.map((item, index) => {
              if (item.divider) {
                return <div key={index} className="my-1 border-t border-edge" />
              }
              const Icon = item.icon
              return (
                <button
                  key={index}
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  onClick={() => {
                    setOpen(false)
                    item.onClick?.()
                  }}
                  className={cn(
                    'flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm',
                    item.danger
                      ? 'text-danger-600 hover:bg-danger-50 dark:text-danger-400 dark:hover:bg-danger-500/10'
                      : 'text-ink-2 hover:bg-soft hover:text-ink',
                    item.disabled && 'cursor-not-allowed opacity-50',
                  )}
                >
                  {Icon && <Icon className="size-4 shrink-0" aria-hidden="true" />}
                  <span className="truncate">{item.label}</span>
                </button>
              )
            })}
          </div>,
          document.body,
        )}
    </div>
  )
}

export function MoreDropdown({ items }) {
  return (
    <Dropdown
      items={items}
      trigger={
        <button
          type="button"
          aria-label="More actions"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-3 hover:bg-soft hover:text-ink"
        >
          <ChevronDown className="size-4 rotate-[-90deg]" aria-hidden="true" />
        </button>
      }
    />
  )
}