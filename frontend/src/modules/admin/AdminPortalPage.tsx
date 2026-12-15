import { useState } from 'react'
import {
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
} from 'lucide-react'
import {
  Button,
  Sidebar,
  Topbar,
  type SidebarNavItem,
} from '@/design-system'
import { useAuth } from '@/modules/auth/AuthContext'
import { BookingsWorkspace } from '@/modules/bookings/BookingsWorkspace'
import { CalendarWorkspace } from '@/modules/calendar/CalendarWorkspace'
import { CustomersWorkspace } from '@/modules/customers/CustomersWorkspace'
import { AdminDashboardView } from '@/modules/dashboards/AdminDashboardView'
import { NotificationBell } from '@/modules/notifications/NotificationBell'
import { PaymentsWorkspace } from '@/modules/payments/PaymentsWorkspace'
import { ScheduleConfigModal } from '@/modules/payments/ScheduleConfigModal'

type AdminTab =
  | 'overview'
  | 'bookings'
  | 'calendar'
  | 'customers'
  | 'payments'
  | 'settings'

const ADMIN_NAV: SidebarNavItem[] = [
  { id: 'overview', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'bookings', label: 'Bookings', icon: <CalendarDays className="h-4 w-4" /> },
  { id: 'calendar', label: 'Calendar', icon: <CalendarDays className="h-4 w-4" /> },
  { id: 'customers', label: 'Customers', icon: <Users className="h-4 w-4" /> },
  { id: 'payments', label: 'Payments', icon: <CreditCard className="h-4 w-4" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
]

export function AdminPortalPage({ onLogout }: { onLogout: () => void }) {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState<AdminTab>('overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false)

  const activeNavLabel =
    ADMIN_NAV.find((n) => n.id === activeTab)?.label ?? 'Dashboard'

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        variant="admin"
        brand={
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-champagne-400">
              SA
            </div>
            <span className="text-sm font-semibold text-slate-900">
              Owner Admin
            </span>
          </div>
        }
        items={ADMIN_NAV}
        activeId={activeTab}
        onSelect={(id) => setActiveTab(id as AdminTab)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        footer={
          <div className="space-y-1 text-xs text-slate-500">
            <p className="font-medium text-slate-800">{user?.full_name}</p>
            <p>{user?.role}</p>
          </div>
        }
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={activeNavLabel}
          subtitle="Aurelia Banquets · Owner Admin Portal"
          onMenuClick={() => setMobileOpen(true)}
          rightSlot={
            <div className="flex items-center gap-2">
              <NotificationBell />
              <Button
                variant="outline"
                size="sm"
                leftIcon={<LogOut className="h-4 w-4" />}
                onClick={async () => {
                  await logout()
                  onLogout()
                }}
              >
                Logout
              </Button>
            </div>
          }
        />

        <div className="space-y-6 p-6">
          {activeTab === 'overview' && <AdminDashboardView />}
          {activeTab === 'bookings' && <BookingsWorkspace />}
          {activeTab === 'calendar' && <CalendarWorkspace />}
          {activeTab === 'customers' && <CustomersWorkspace />}
          {activeTab === 'payments' && (
            <PaymentsWorkspace canConfigureSchedule />
          )}

          {activeTab === 'settings' && (
            <div className="max-w-xl space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-semibold text-slate-900">
                Default Installment Schedule
              </h2>
              <p className="text-sm text-slate-600">
                Configure default booking advance and pre-event installment
                percentages and due dates.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setScheduleModalOpen(true)}
              >
                Configure Payment Schedule
              </Button>
            </div>
          )}
        </div>
      </div>

      <ScheduleConfigModal
        open={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
        onSaved={() => {}}
      />
    </div>
  )
}
