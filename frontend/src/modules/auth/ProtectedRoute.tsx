import type { ReactNode } from 'react'
import { ShieldAlert } from 'lucide-react'
import { Button, Skeleton } from '@/design-system'
import { useAuth } from './AuthContext'
import type { Permission, UserRole } from './types'

interface ProtectedRouteProps {
  children: ReactNode
  allowedRoles?: UserRole[]
  requiredPermission?: Permission
  onUnauthenticated: () => void
  onGoBack?: () => void
}

export function ProtectedRoute({
  children,
  allowedRoles,
  requiredPermission,
  onUnauthenticated,
  onGoBack,
}: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading, hasPermission } = useAuth()

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 p-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6">
        <div className="max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Authentication Required
          </h2>
          <p className="text-sm text-slate-600">
            Please sign in with your Super Admin or Staff credentials to access
            this workspace.
          </p>
          <Button variant="primary" onClick={onUnauthenticated}>
            Go to Sign In
          </Button>
        </div>
      </div>
    )
  }

  const roleAllowed = !allowedRoles || allowedRoles.includes(user.role)
  const permAllowed = !requiredPermission || hasPermission(requiredPermission)

  if (!roleAllowed || !permAllowed) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6">
        <div className="max-w-md space-y-4 rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            403 &middot; Access Denied
          </h2>
          <p className="text-sm text-slate-600">
            Your role (<span className="font-semibold">{user.role}</span>) does
            not have permission to view this section.
          </p>
          {onGoBack && (
            <Button variant="outline" onClick={onGoBack}>
              Return to Permitted Workspace
            </Button>
          )}
        </div>
      </div>
    )
  }

  return <>{children}</>
}
