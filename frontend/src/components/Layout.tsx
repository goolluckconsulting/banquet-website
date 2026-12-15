import type { ReactNode } from 'react'
import { env } from '@/config/env'

interface LayoutProps {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/15 text-sm font-bold text-amber-400 ring-1 ring-amber-500/30">
              BH
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-slate-100">
                {env.appName}
              </h1>
              <p className="text-xs text-slate-400">
                Phase 1 &middot; Modular Monolith Foundation
              </p>
            </div>
          </div>

          <span className="rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-300">
            API v1
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
    </div>
  )
}
