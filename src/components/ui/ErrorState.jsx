import { AlertTriangle, RefreshCw, ShieldX, WifiOff, FileQuestion } from 'lucide-react'
import { Button } from './Button'

export function ErrorState({
  title = 'Something went wrong',
  description,
  onRetry,
  type = 'error',
  className,
}) {
  const icons = {
    error: AlertTriangle,
    network: WifiOff,
    permission: ShieldX,
    notfound: FileQuestion,
  }
  const Icon = icons[type] || AlertTriangle
  return (
    <div className={`flex flex-col items-center justify-center px-6 py-14 text-center ${className || ''}`}>
      <div className="mb-3 flex size-12 items-center justify-center rounded-xl border border-danger-200 bg-danger-50 text-danger-600 dark:border-danger-500/30 dark:bg-danger-500/10 dark:text-danger-400">
        <Icon className="size-6" aria-hidden="true" />
      </div>
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-3">{description}</p>}
      {onRetry && (
        <Button variant="outline" onClick={onRetry} className="mt-4">
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </Button>
      )}
    </div>
  )
}

export function NotFoundState({ title = 'Page not found', description, onBack }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <p className="text-5xl font-bold text-ink-3/40">404</p>
      <h1 className="mt-2 text-lg font-semibold text-ink">{title}</h1>
      <p className="mt-1 max-w-sm text-sm text-ink-3">{description || 'The page you are looking for does not exist or has been moved.'}</p>
      {onBack && <Button variant="outline" onClick={onBack} className="mt-5">Go back</Button>}
    </div>
  )
}