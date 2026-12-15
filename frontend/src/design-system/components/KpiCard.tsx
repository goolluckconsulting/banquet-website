import type { ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { cn } from '../utils/cn'
import { Skeleton } from './Skeleton'

export interface KpiCardProps {
  title: string
  value: string | number
  delta?: {
    value: string
    trend: 'up' | 'down' | 'neutral'
  }
  subtitle?: string
  icon?: ReactNode
  loading?: boolean
  className?: string
}

export function KpiCard({
  title,
  value,
  delta,
  subtitle,
  icon,
  loading = false,
  className,
}: KpiCardProps) {
  if (loading) {
    return (
      <div
        className={cn(
          'rounded-[var(--radius-card)] border border-slate-200 bg-white p-5 shadow-[var(--shadow-soft)]',
          className,
        )}
      >
        <Skeleton className="h-4 w-28" />
        <Skeleton className="mt-3 h-8 w-24" />
        <Skeleton className="mt-3 h-3 w-36" />
      </div>
    )
  }

  return (
    <div
      className={cn(
        'rounded-[var(--radius-card)] border border-slate-200 bg-white p-5 shadow-[var(--shadow-soft)] transition-shadow hover:shadow-[var(--shadow-card)]',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
          {title}
        </span>
        {icon && (
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 text-slate-600 ring-1 ring-slate-200/70">
            {icon}
          </div>
        )}
      </div>

      <div className="mt-2.5 flex items-baseline gap-2.5">
        <span className="text-2xl font-bold tracking-tight text-slate-900">
          {value}
        </span>
        {delta && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold',
              delta.trend === 'up' && 'bg-emerald-50 text-emerald-700',
              delta.trend === 'down' && 'bg-rose-50 text-rose-700',
              delta.trend === 'neutral' && 'bg-slate-100 text-slate-600',
            )}
          >
            {delta.trend === 'up' && <ArrowUpRight className="h-3.5 w-3.5" />}
            {delta.trend === 'down' && <ArrowDownRight className="h-3.5 w-3.5" />}
            {delta.trend === 'neutral' && <Minus className="h-3.5 w-3.5" />}
            {delta.value}
          </span>
        )}
      </div>

      {subtitle && <p className="mt-2 text-xs text-slate-500">{subtitle}</p>}
    </div>
  )
}
