import { createPortal } from 'react-dom'
import { CheckCircle2, Info, AlertTriangle, AlertCircle, X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { cn } from '../../lib/cn'

const toneConfig = {
  success: { icon: CheckCircle2, classes: 'border-success-200 dark:border-success-500/30' },
  info: { icon: Info, classes: 'border-info-200 dark:border-info-500/30' },
  warning: { icon: AlertTriangle, classes: 'border-warning-200 dark:border-warning-500/30' },
  danger: { icon: AlertCircle, classes: 'border-danger-200 dark:border-danger-500/30' },
}

export function ToastViewport() {
  const { toasts, dismissToast } = useApp()

  return createPortal(
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => {
        const config = toneConfig[toast.tone] || toneConfig.info
        const Icon = config.icon
        return (
          <div
            key={toast.id}
            role="status"
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-lg border bg-panel px-4 py-3 shadow-popover animate-toast-in',
              config.classes,
            )}
          >
            <Icon
              className={cn(
                'mt-0.5 size-4.5 shrink-0',
                toast.tone === 'success' && 'text-success-600 dark:text-success-400',
                toast.tone === 'info' && 'text-info-600 dark:text-info-400',
                toast.tone === 'warning' && 'text-warning-600 dark:text-warning-400',
                toast.tone === 'danger' && 'text-danger-600 dark:text-danger-400',
              )}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              {toast.title && <p className="text-sm font-medium text-ink">{toast.title}</p>}
              {toast.message && <p className="mt-0.5 text-xs text-ink-2">{toast.message}</p>}
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
              className="rounded p-0.5 text-ink-3 hover:bg-soft hover:text-ink"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>,
    document.body,
  )
}