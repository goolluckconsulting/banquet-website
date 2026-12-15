import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { cn } from '../utils/cn'

export interface SidebarNavItem {
  id: string
  label: string
  icon: ReactNode
  badge?: string | number
  onClick?: () => void
}

export interface SidebarProps {
  brand: ReactNode
  items: SidebarNavItem[]
  activeId: string
  onSelect: (id: string) => void
  variant?: 'admin' | 'staff'
  collapsed?: boolean
  onToggleCollapse?: () => void
  mobileOpen?: boolean
  onMobileClose?: () => void
  footer?: ReactNode
}

export function Sidebar({
  brand,
  items,
  activeId,
  onSelect,
  variant = 'admin',
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onMobileClose,
  footer,
}: SidebarProps) {
  const isStaff = variant === 'staff'

  const navContent = (isMobile: boolean) => (
    <div
      className={cn(
        'flex h-full flex-col border-r transition-all duration-200',
        isStaff
          ? 'border-stone-200 bg-stone-50 text-stone-800'
          : 'border-slate-200 bg-white text-slate-800',
        !isMobile && (collapsed ? 'w-[72px]' : 'w-64'),
        isMobile && 'w-72',
      )}
    >
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4">
        <div className={cn('min-w-0 flex-1', collapsed && !isMobile && 'hidden')}>
          {brand}
        </div>
        {!isMobile && onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        )}
        {isMobile && onMobileClose && (
          <button
            type="button"
            onClick={onMobileClose}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {items.map((item) => {
          const active = item.id === activeId
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.id)
                item.onClick?.()
                if (isMobile) onMobileClose?.()
              }}
              title={collapsed && !isMobile ? item.label : undefined}
              className={cn(
                'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer',
                active
                  ? isStaff
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                collapsed && !isMobile && 'justify-center px-0',
              )}
            >
              <span className="shrink-0">{item.icon}</span>
              {(!collapsed || isMobile) && (
                <>
                  <span className="flex-1 truncate text-left">{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 text-slate-600',
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </button>
          )
        })}
      </nav>

      {footer && (!collapsed || isMobile) && (
        <div className="border-t border-slate-100 p-4">{footer}</div>
      )}
    </div>
  )

  return (
    <>
      <aside className="hidden lg:block lg:shrink-0">{navContent(false)}</aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onMobileClose}
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative z-10 h-full"
            >
              {navContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
