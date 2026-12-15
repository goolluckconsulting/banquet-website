import { cn } from '../utils/cn'

export type BadgeStatus =
  | 'confirmed'
  | 'pending'
  | 'cancelled'
  | 'completed'
  | 'in_progress'
  | 'draft'
  | 'active'
  | 'inactive'

export interface StatusBadgeProps {
  status: BadgeStatus
  label?: string
  dot?: boolean
  className?: string
}

const STATUS_STYLES: Record<
  BadgeStatus,
  { container: string; dot: string; defaultLabel: string }
> = {
  confirmed: {
    container: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    dot: 'bg-emerald-500',
    defaultLabel: 'Confirmed',
  },
  active: {
    container: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    dot: 'bg-emerald-500',
    defaultLabel: 'Active',
  },
  completed: {
    container: 'bg-sky-50 text-sky-700 ring-sky-200',
    dot: 'bg-sky-500',
    defaultLabel: 'Completed',
  },
  in_progress: {
    container: 'bg-amber-50 text-amber-700 ring-amber-200',
    dot: 'bg-amber-500',
    defaultLabel: 'In Progress',
  },
  pending: {
    container: 'bg-amber-50 text-amber-700 ring-amber-200',
    dot: 'bg-amber-500',
    defaultLabel: 'Pending',
  },
  cancelled: {
    container: 'bg-rose-50 text-rose-700 ring-rose-200',
    dot: 'bg-rose-500',
    defaultLabel: 'Cancelled',
  },
  draft: {
    container: 'bg-slate-100 text-slate-700 ring-slate-200',
    dot: 'bg-slate-400',
    defaultLabel: 'Draft',
  },
  inactive: {
    container: 'bg-slate-100 text-slate-600 ring-slate-200',
    dot: 'bg-slate-400',
    defaultLabel: 'Inactive',
  },
}

export function StatusBadge({
  status,
  label,
  dot = true,
  className,
}: StatusBadgeProps) {
  const style = STATUS_STYLES[status]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        style.container,
        className,
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', style.dot)} />}
      <span>{label ?? style.defaultLabel}</span>
    </span>
  )
}
