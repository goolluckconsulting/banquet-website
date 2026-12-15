import { useState } from 'react'
import {
  Calendar,
  ClipboardList,
  CreditCard,
  History,
  LayoutDashboard,
  LogOut,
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
import { StaffDashboardView } from '@/modules/dashboards/StaffDashboardView'
import { NotificationBell } from '@/modules/notifications/NotificationBell'
import { PaymentsWorkspace } from '@/modules/payments/PaymentsWorkspace'

type StaffTab =
  | 'dashboard'
  | 'calendar'
  | 'bookings'
  | 'customers'
  | 'payments'
  | 'history'

const STAFF_NAV: SidebarNavItem[] = [
  { id: 'dashboard', label: "Today's Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'calendar', label: 'Booking Calendar', icon: <Calendar className="h-4 w-4" /> },
  { id: 'bookings', label: 'Bookings', icon: <ClipboardList className="h-4 w-4" /> },
  { id: 'customers', label: 'Customers', icon: <Users className="h-4 w-4" /> },
  { id: 'payments', label: 'Payment Recording', icon: <CreditCard className="h-4 w-4" /> },
  { id: 'history', label: 'Booking History', icon: <History className="h-4 w-4" /> },
]

export function StaffPortalPage({ onLogout }: { onLogout: () => void }) {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState<StaffTab>('dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)

  const activeLabel =
    STAFF_NAV.find((i) => i.id === activeTab)?.label ?? 'Staff Workspace'

  return (
    <div className="flex min-h-screen bg-stone-50">
      <Sidebar
        variant="staff"
        brand={
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-xs font-bold text-white">
              ST
            </div>
            <span className="text-sm font-semibold text-stone-900">
              Staff Portal
            </span>
          </div>
        }
        items={STAFF_NAV}
        activeId={activeTab}
        onSelect={(id) => setActiveTab(id as StaffTab)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        footer={
          <div className="space-y-1 text-xs text-stone-500">
            <p className="font-medium text-stone-800">{user?.full_name}</p>
            <p>Role: {user?.role}</p>
          </div>
        }
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={activeLabel}
          subtitle="Calendar, bookings, customers & payment recording"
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
          {activeTab === 'dashboard' && <StaffDashboardView />}
          {activeTab === 'calendar' && <CalendarWorkspace />}
          {(activeTab === 'bookings' || activeTab === 'history') && (
            <BookingsWorkspace />
          )}
          {activeTab === 'customers' && <CustomersWorkspace />}
          {activeTab === 'payments' && (
            <PaymentsWorkspace canConfigureSchedule={false} />
          )}
        </div>
      </div>
    </div>
  )
}
