import { useNavigate } from 'react-router-dom'
import { Home, ArrowLeft } from 'lucide-react'
import { Button } from '../components/ui/Button'

export default function NotFound() {
  const navigate = useNavigate()

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-6xl font-bold tracking-tight text-primary-600 dark:text-primary-400">404</p>
      <h1 className="text-xl font-semibold text-ink">Page not found</h1>
      <p className="max-w-md text-sm text-ink-3">
        The page you're looking for doesn't exist or may have been moved. Check the address or head back to the dashboard.
      </p>
      <div className="flex gap-2">
        <Button variant="outline" leftIcon={ArrowLeft} onClick={() => navigate(-1)}>Go back</Button>
        <Button variant="primary" leftIcon={Home} onClick={() => navigate('/dashboard')}>Go to dashboard</Button>
      </div>
    </div>
  )
}