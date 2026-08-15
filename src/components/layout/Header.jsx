import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, Menu, Moon, Settings, Sun, LogOut, Building } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { buildBreadcrumbs } from '../../config/navigation'
import { Breadcrumbs } from './Breadcrumbs'
import { GlobalSearch } from './GlobalSearch'
import { Avatar } from '../ui/Avatar'
import { Dropdown } from '../ui/Dropdown'

export function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const { setMobileSidebarOpen, theme, setTheme, unreadNotifications, currentUser } = useApp()
  const crumbs = buildBreadcrumbs(location.pathname)

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-edge bg-panel/95 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        aria-label="Open navigation"
        onClick={() => setMobileSidebarOpen(true)}
        className="rounded-lg p-2 text-ink-2 hover:bg-soft lg:hidden"
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>

      <div className="hidden min-w-0 md:block">
        <Breadcrumbs items={crumbs} />
      </div>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <div className="hidden sm:block">
          <GlobalSearch />
        </div>

        <button
          type="button"
          aria-label="Toggle dark mode"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="rounded-lg p-2 text-ink-2 hover:bg-soft"
        >
          {theme === 'dark' ? <Sun className="size-4.5" aria-hidden="true" /> : <Moon className="size-4.5" aria-hidden="true" />}
        </button>

        <button
          type="button"
          aria-label={`Notifications${unreadNotifications ? ` (${unreadNotifications} unread)` : ''}`}
          onClick={() => navigate('/notifications')}
          className="relative rounded-lg p-2 text-ink-2 hover:bg-soft"
        >
          <Bell className="size-4.5" aria-hidden="true" />
          {unreadNotifications > 0 && (
            <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-danger-500 text-[10px] font-semibold text-white">
              {unreadNotifications}
            </span>
          )}
        </button>

        <Dropdown
          align="end"
          width="w-60"
          trigger={
            <button
              type="button"
              aria-label="User menu"
              className="flex items-center gap-2 rounded-lg p-1 pr-1.5 hover:bg-soft"
            >
              <Avatar firstName={currentUser?.firstName} lastName={currentUser?.lastName} size="sm" />
              <span className="hidden max-w-32 truncate text-sm font-medium text-ink md:block">
                {currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'User'}
              </span>
            </button>
          }
          items={[
            {
              label: currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'User',
              disabled: true,
            },
            { divider: true },
            {
              label: currentUser?.email || '—',
              disabled: true,
            },
            { divider: true },
            {
              label: 'Settings',
              icon: Settings,
              onClick: () => navigate('/settings'),
            },
            {
              label: 'Organizations',
              icon: Building,
              onClick: () => navigate('/settings/organization'),
            },
            { divider: true },
            {
              label: 'Log out',
              icon: LogOut,
              danger: true,
              onClick: () => navigate('/dashboard'),
            },
          ]}
        />
      </div>
    </header>
  )
}