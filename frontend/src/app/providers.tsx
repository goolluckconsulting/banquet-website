'use client'

import type { ReactNode } from 'react'
import { MotionConfig } from 'framer-motion'
import { ToastProvider } from '@/design-system'
import { AuthProvider } from '@/modules/auth/AuthContext'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AuthProvider>{children}</AuthProvider>
      </ToastProvider>
    </MotionConfig>
  )
}
