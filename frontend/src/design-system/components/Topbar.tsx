import type { ReactNode } from 'react'
import { Menu } from 'lucide-react'
import { cn } from '../utils/cn'

export interface TopbarProps {
  title: string
  subtitle?: string
  onMenuClick?: () => void
  leftSlot?: ReactNode
  rightSlot?: ReactNode
  className?: string
}

export function Topbar({
  title,
  subtitle,
  onMenuClick,
  leftSlot,
  rightSlot,
  className,
}: TopbarProps) {
  return (
    <header
      className={cn(
        'sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6',
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
            {title}
          </h1>
          {subtitle && (
            <p className="truncate text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        {leftSlot}
      </div>

      {rightSlot && (
        <div className="flex shrink-0 items-center gap-2.5">{rightSlot}</div>
      )}
    </header>
  )
}
