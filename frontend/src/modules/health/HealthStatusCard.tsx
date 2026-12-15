import { useCallback, useEffect, useState } from 'react'
import { env } from '@/config/env'
import { ApiError } from '@/types/api'
import { healthService } from './healthService'
import type { HealthResponse } from './types'

type LoadState =
  | { status: 'loading' }
  | { status: 'ok'; data: HealthResponse }
  | { status: 'error'; message: string; code?: string }

export function HealthStatusCard() {
  const [state, setState] = useState<LoadState>({ status: 'loading' })

  const checkHealth = useCallback(async () => {
    setState({ status: 'loading' })
    try {
      const data = await healthService.getHealth()
      setState({ status: 'ok', data })
    } catch (err) {
      if (err instanceof ApiError) {
        setState({ status: 'error', message: err.message, code: err.code })
      } else {
        setState({
          status: 'error',
          message:
            err instanceof Error ? err.message : 'Unable to reach backend API',
        })
      }
    }
  }, [])

  useEffect(() => {
    void checkHealth()
  }, [checkHealth])

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">
            Backend API &amp; Database Health
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Endpoint:{' '}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 text-xs text-amber-300">
              {env.apiBaseUrl}/health
            </code>
          </p>
        </div>

        <button
          type="button"
          onClick={() => void checkHealth()}
          className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:border-amber-500/60 hover:bg-slate-700"
        >
          Refresh Check
        </button>
      </div>

      <div className="mt-6">
        {state.status === 'loading' && (
          <div className="flex items-center gap-3 text-sm text-slate-300">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-amber-400" />
            Checking API connectivity...
          </div>
        )}

        {state.status === 'ok' && (
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
                API Status
              </dt>
              <dd className="mt-2 flex items-center gap-2 text-sm font-semibold text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                {state.data.status.toUpperCase()}
              </dd>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Database
              </dt>
              <dd className="mt-2 flex items-center gap-2 text-sm font-semibold text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                {state.data.database}
              </dd>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Service
              </dt>
              <dd className="mt-2 text-sm font-medium text-slate-200">
                {state.data.service}
              </dd>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Version
              </dt>
              <dd className="mt-2 text-sm font-medium text-slate-200">
                v{state.data.version}
              </dd>
            </div>
          </dl>
        )}

        {state.status === 'error' && (
          <div className="rounded-lg border border-rose-500/30 bg-rose-950/30 p-4 text-sm text-rose-200">
            <div className="font-semibold text-rose-300">
              Connection Unavailable {state.code ? `(${state.code})` : ''}
            </div>
            <p className="mt-1 text-rose-200/80">{state.message}</p>
            <p className="mt-2 text-xs text-slate-400">
              Start the Rust backend on port 8080 and ensure PostgreSQL is
              running.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
