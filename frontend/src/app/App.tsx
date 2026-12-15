'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { AdminPortalPage } from '@/modules/admin/AdminPortalPage'
import { ProtectedRoute } from '@/modules/auth/ProtectedRoute'
import { LoginPage } from '@/modules/auth/pages/LoginPage'
import { AdminShowcase } from '@/modules/design-showcase/AdminShowcase'
import { ComponentsShowcase } from '@/modules/design-showcase/ComponentsShowcase'
import { PublicShowcase } from '@/modules/design-showcase/PublicShowcase'
import { StaffShowcase } from '@/modules/design-showcase/StaffShowcase'
import { PublicLayout } from '@/modules/public/components/PublicLayout'
import { type PublicRoute } from '@/modules/public/data/banquetConfig'
import { AboutPage } from '@/modules/public/pages/AboutPage'
import { ContactPage } from '@/modules/public/pages/ContactPage'
import { FacilitiesPage } from '@/modules/public/pages/FacilitiesPage'
import { GalleryPage } from '@/modules/public/pages/GalleryPage'
import { HomePage } from '@/modules/public/pages/HomePage'
import { PackagesPage } from '@/modules/public/pages/PackagesPage'
import { ServicesPage } from '@/modules/public/pages/ServicesPage'
import { StaffPortalPage } from '@/modules/staff/StaffPortalPage'
import { cn } from '@/design-system'

type AppRoute = PublicRoute | '/login' | '/admin' | '/staff'

const PUBLIC_ROUTES: PublicRoute[] = [
  '/',
  '/about',
  '/gallery',
  '/facilities',
  '/services',
  '/packages',
  '/contact',
]

const ALL_ROUTES: AppRoute[] = [...PUBLIC_ROUTES, '/login', '/admin', '/staff']

function parseRoute(pathname: string): AppRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  return ALL_ROUTES.includes(normalized as AppRoute)
    ? (normalized as AppRoute)
    : '/'
}

type DesignTab = 'public' | 'admin' | 'staff' | 'components'

export function App() {
  const pathname = usePathname() || '/'
  const router = useRouter()
  const [route, setRoute] = useState<AppRoute>(() => parseRoute(pathname))

  const [showDesignSystem, setShowDesignSystem] = useState(false)
  const [designTab, setDesignTab] = useState<DesignTab>('public')

  useEffect(() => {
    setRoute(parseRoute(pathname))
  }, [pathname])

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname || '/'))
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigate = (nextRoute: AppRoute) => {
    if (nextRoute === route) return

    const isCurrentPublic = PUBLIC_ROUTES.includes(route as PublicRoute)
    const isNextPublic = PUBLIC_ROUTES.includes(nextRoute as PublicRoute)

    if (isCurrentPublic && isNextPublic) {
      window.history.pushState(null, '', nextRoute)
      setRoute(nextRoute)
      return
    }

    router.push(nextRoute)
  }

  if (showDesignSystem) {
    return (
      <div className="min-h-screen bg-slate-100">
        <div className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowDesignSystem(false)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              &larr; Back to Public Website
            </button>

            <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
              {(
                [
                  { id: 'public', label: 'Public Luxury' },
                  { id: 'admin', label: 'Admin SaaS' },
                  { id: 'staff', label: 'Staff Minimal' },
                  { id: 'components', label: 'All Components' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDesignTab(item.id)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                    designTab === item.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {designTab === 'public' && <PublicShowcase />}
        {designTab === 'admin' && <AdminShowcase />}
        {designTab === 'staff' && <StaffShowcase />}
        {designTab === 'components' && <ComponentsShowcase />}
      </div>
    )
  }

  if (route === '/login') {
    return (
      <LoginPage
        onBackToSite={() => navigate('/')}
        onSuccess={(role) => navigate(role === 'SUPER_ADMIN' ? '/admin' : '/staff')}
      />
    )
  }

  if (route === '/admin') {
    return (
      <ProtectedRoute
        allowedRoles={['SUPER_ADMIN']}
        requiredPermission="dashboard_view"
        onUnauthenticated={() => navigate('/login')}
        onGoBack={() => navigate('/staff')}
      >
        <AdminPortalPage onLogout={() => navigate('/login')} />
      </ProtectedRoute>
    )
  }

  if (route === '/staff') {
    return (
      <ProtectedRoute
        allowedRoles={['SUPER_ADMIN', 'STAFF']}
        requiredPermission="calendar_view"
        onUnauthenticated={() => navigate('/login')}
        onGoBack={() => navigate('/')}
      >
        <StaffPortalPage onLogout={() => navigate('/login')} />
      </ProtectedRoute>
    )
  }

  const publicRoute = PUBLIC_ROUTES.includes(route as PublicRoute)
    ? (route as PublicRoute)
    : '/'

  return (
    <PublicLayout
      currentRoute={publicRoute}
      onNavigate={navigate}
      onOpenPortal={() => navigate('/login')}
    >
      {publicRoute === '/' && <HomePage onNavigate={navigate} />}
      {publicRoute === '/about' && <AboutPage onNavigate={navigate} />}
      {publicRoute === '/gallery' && <GalleryPage />}
      {publicRoute === '/facilities' && <FacilitiesPage onNavigate={navigate} />}
      {publicRoute === '/services' && <ServicesPage onNavigate={navigate} />}
      {publicRoute === '/packages' && <PackagesPage onNavigate={navigate} />}
      {publicRoute === '/contact' && <ContactPage />}
    </PublicLayout>
  )
}

export default App
