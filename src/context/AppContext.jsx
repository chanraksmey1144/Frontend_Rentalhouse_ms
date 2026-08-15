import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../services/api'

const AppContext = createContext(null)

const THEME_KEY = 'rms-theme'
const SIDEBAR_KEY = 'rms-sidebar-collapsed'

function getInitialTheme() {
  const saved = localStorage.getItem(THEME_KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return 'light'
}

function getSystemTheme() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

let toastId = 0

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem(SIDEBAR_KEY) === 'true',
  )
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [toasts, setToasts] = useState([])
  const [currentUser, setCurrentUser] = useState(null)
  const [organization, setOrganization] = useState(null)
  const [unreadNotifications, setUnreadNotifications] = useState(0)
  const toastTimers = useRef(new Map())

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark' || (theme === 'system' && getSystemTheme() === 'dark')) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem(SIDEBAR_KEY, String(sidebarCollapsed))
  }, [sidebarCollapsed])

  useEffect(() => {
    let active = true
    Promise.all([api.get('users', 'user_1'), api.get('organizations', 'org_1')])
      .then(([user, org]) => {
        if (!active) return
        setCurrentUser(user)
        setOrganization(org)
      })
      .catch(() => {
        if (!active) return
        setCurrentUser(null)
        setOrganization(null)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    api.list('notifications').then((items) => {
      if (!active) return
      setUnreadNotifications(items.filter((n) => !n.read).length)
    })
    return () => {
      active = false
    }
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
    const timer = toastTimers.current.get(id)
    if (timer) {
      clearTimeout(timer)
      toastTimers.current.delete(id)
    }
  }, [])

  const showToast = useCallback(
    ({ title, message, tone = 'info', duration = 4000 }) => {
      const id = (toastId += 1)
      setToasts((prev) => [...prev, { id, title, message, tone }])
      const timer = setTimeout(() => dismissToast(id), duration)
      toastTimers.current.set(id, timer)
      return id
    },
    [dismissToast],
  )

  useEffect(() => {
    return () => {
      toastTimers.current.forEach((t) => clearTimeout(t))
    }
  }, [])

  const markNotificationsRead = useCallback(() => {
    setUnreadNotifications(0)
  }, [])

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      sidebarCollapsed,
      setSidebarCollapsed,
      mobileSidebarOpen,
      setMobileSidebarOpen,
      toasts,
      showToast,
      dismissToast,
      currentUser,
      organization,
      unreadNotifications,
      markNotificationsRead,
    }),
    [
      theme,
      sidebarCollapsed,
      mobileSidebarOpen,
      toasts,
      showToast,
      dismissToast,
      currentUser,
      organization,
      unreadNotifications,
      markNotificationsRead,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}