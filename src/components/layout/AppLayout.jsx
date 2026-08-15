import { Outlet, useLocation } from 'react-router-dom'
import { Suspense, useEffect } from 'react'
import { DesktopSidebar, MobileSidebar } from './Sidebar'
import { Header } from './Header'
import { ToastViewport } from '../ui/Toast'
import { Skeleton } from '../ui/Skeleton'

function PageFallback() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  )
}

export function AppLayout() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [location.pathname])

  return (
    <div className="flex h-screen overflow-hidden bg-canvas">
      <DesktopSidebar />
      <MobileSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
            <Suspense fallback={<PageFallback />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>
      <ToastViewport />
    </div>
  )
}