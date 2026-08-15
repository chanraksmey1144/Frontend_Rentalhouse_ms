import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { cn } from '../../lib/cn'

export function Breadcrumbs({ items }) {
  if (!items || items.length === 0) return null
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex flex-wrap items-center gap-1 text-sm">
        <li>
          <Link to="/dashboard" className="text-ink-3 transition-colors hover:text-ink">
            Home
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={index} className="flex min-w-0 items-center gap-1">
            <ChevronRight className="size-3.5 shrink-0 text-ink-3/60" aria-hidden="true" />
            {item.to ? (
              <Link to={item.to} className="truncate text-ink-3 transition-colors hover:text-ink">
                {item.label}
              </Link>
            ) : (
              <span className={cn('truncate', index === items.length - 1 ? 'font-medium text-ink' : 'text-ink-3')}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}