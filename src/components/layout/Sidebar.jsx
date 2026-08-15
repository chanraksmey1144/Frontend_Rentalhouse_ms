import { NavLink, useNavigate } from 'react-router-dom'
import { Building, ChevronLeft, LogOut } from 'lucide-react'
import { navigation } from '../../config/navigation'
import { useApp } from '../../context/AppContext'
import { cn } from '../../lib/cn'
import { Avatar } from '../ui/Avatar'
import { Tooltip } from '../ui/Tooltip'

function Brand({ collapsed }) {
  const { organization } = useApp()
  return (
    <div className={cn('flex items-center gap-2.5 px-3 py-4', collapsed && 'justify-center px-2')}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-600 text-white dark:bg-primary-500">
        <Building className="size-4.5" aria-hidden="true" />
      </span>
      {!collapsed && (
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{organization?.name || 'Property Manager'}</p>
          <p className="truncate text-[11px] text-ink-3">{organization?.city || 'Rental Management'}</p>
        </div>
      )}
    </div>
  )
}

function NavItem({ item, collapsed }) {
  const Icon = item.icon
  return (
    <Tooltip content={item.label} side="right" className="hidden lg:block">
      <NavLink
        to={item.to}
        end
        className={({ isActive }) =>
          cn(
            'group flex items-center gap-2.5 rounded-lg py-2 text-sm font-medium transition-colors',
            collapsed ? 'justify-center px-0' : 'px-2.5',
            isActive
              ? 'bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300'
              : 'text-ink-2 hover:bg-soft hover:text-ink',
          )
        }
      >
        <Icon className="size-4.5 shrink-0" aria-hidden="true" />
        {!collapsed && <span className="truncate">{item.label}</span>}
      </NavLink>
    </Tooltip>
  )
}

export function SidebarContent({ collapsed }) {
  return (
    <nav className="flex-1 overflow-y-auto px-2.5 py-2" aria-label="Main navigation">
      {navigation.map((group) => (
        <div key={group.label} className="mb-1">
          {!collapsed && (
            <p className="px-2.5 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-ink-3">
              {group.label}
            </p>
          )}
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => (
              <li key={item.to}>
                <NavItem item={item} collapsed={collapsed} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

function UserArea({ collapsed }) {
  const { currentUser, setMobileSidebarOpen } = useApp()
  const navigate = useNavigate()
  return (
    <div className="border-t border-edge p-2.5">
      <div
        className={cn(
          'flex items-center gap-2.5 rounded-lg p-1.5',
          collapsed && 'justify-center p-0',
        )}
      >
        <Avatar firstName={currentUser?.firstName} lastName={currentUser?.lastName} size="sm" />
        {!collapsed && (
          <>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">
                {currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'Loading…'}
              </p>
              <p className="truncate text-xs text-ink-3">{currentUser?.email}</p>
            </div>
            <button
              type="button"
              aria-label="Log out"
              onClick={() => {
                setMobileSidebarOpen(false)
                navigate('/dashboard')
              }}
              className="rounded-lg p-1.5 text-ink-3 hover:bg-soft hover:text-ink"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export function DesktopSidebar() {
  const { sidebarCollapsed, setSidebarCollapsed } = useApp()
  return (
    <aside
      className={cn(
        'hidden lg:flex flex-col border-r border-edge bg-panel transition-[width] duration-200',
        sidebarCollapsed ? 'w-16' : 'w-64',
      )}
    >
      <Brand collapsed={sidebarCollapsed} />
      <SidebarContent collapsed={sidebarCollapsed} />
      <div className="flex items-center justify-center border-t border-edge py-2">
        <Tooltip content={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} side="top">
          <button
            type="button"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="rounded-lg p-2 text-ink-3 hover:bg-soft hover:text-ink"
          >
            <ChevronLeft className={cn('size-4 transition-transform', sidebarCollapsed && 'rotate-180')} aria-hidden="true" />
          </button>
        </Tooltip>
      </div>
      <UserArea collapsed={sidebarCollapsed} />
    </aside>
  )
}

export function MobileSidebar() {
  const { mobileSidebarOpen, setMobileSidebarOpen } = useApp()
  if (!mobileSidebarOpen) return null
  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
      <div
        className="absolute inset-0 bg-black/40 animate-overlay-in"
        onClick={() => setMobileSidebarOpen(false)}
        aria-hidden="true"
      />
      <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-panel shadow-popover animate-panel-in">
        <Brand collapsed={false} />
        <SidebarContent collapsed={false} />
        <UserArea collapsed={false} />
      </aside>
    </div>
  )
}