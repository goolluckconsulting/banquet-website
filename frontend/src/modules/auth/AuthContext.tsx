import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { setAccessTokenProvider } from '@/services/apiClient'
import { authService } from './authService'
import type { AuthUser, LoginRequest, Permission } from './types'

interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: LoginRequest) => Promise<AuthUser>
  logout: () => Promise<void>
  hasPermission: (permission: Permission) => boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const accessTokenRef = useRef<string | null>(null)

  useEffect(() => {
    setAccessTokenProvider(() => accessTokenRef.current)
  }, [])

  // Attempt silent session restore via HttpOnly refresh cookie on mount
  useEffect(() => {
    let active = true
    async function restoreSession() {
      try {
        const res = await authService.refresh()
        if (!active) return
        accessTokenRef.current = res.access_token
        setUser(res.user)
      } catch {
        if (!active) return
        accessTokenRef.current = null
        setUser(null)
      } finally {
        if (active) setIsLoading(false)
      }
    }
    void restoreSession()
    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (credentials: LoginRequest) => {
    const res = await authService.login(credentials)
    accessTokenRef.current = res.access_token
    setUser(res.user)
    return res.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } finally {
      accessTokenRef.current = null
      setUser(null)
    }
  }, [])

  const hasPermission = useCallback(
    (permission: Permission) => {
      if (!user) return false
      return user.permissions.includes(permission)
    },
    [user],
  )

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        logout,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
