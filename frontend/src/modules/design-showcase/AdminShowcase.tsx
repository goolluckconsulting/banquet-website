import { useState } from 'react'
import {
  Building2,
  CalendarDays,
  LayoutDashboard,
  Settings,
  Users,
} from 'lucide-react'
import {
  AreaTrendChart,
  BarComparisonChart,
  Button,
  ChartCard,
  DonutDistributionChart,
  KpiCard,
  Sidebar,
  StatusBadge,
  Table,
  Topbar,
  type BadgeStatus,
  type SidebarNavItem,
  type TableColumn,
} from '@/design-system'

interface HallRow {
  id: string
  hall: string
  capacity: number
  wing: string
  status: BadgeStatus
}

const SAMPLE_ROWS: HallRow[] = [
  { id: '1', hall: 'Grand Aurelia Ballroom', capacity: 650, wing: 'East Wing', status: 'active' },
  { id: '2', hall: 'Ivory Courtyard Pavilion', capacity: 320, wing: 'Garden', status: 'confirmed' },
  { id: '3', hall: 'Champagne Terrace', capacity: 180, wing: 'Rooftop', status: 'in_progress' },
  { id: '4', hall: 'Charcoal Boardroom', capacity: 60, wing: 'Mezzanine', status: 'draft' },
]

const MONTHLY_UTILIZATION = [
  { month: 'Jul', events: 18 },
  { month: 'Aug', events: 24 },
  { month: 'Sep', events: 29 },
  { month: 'Oct', events: 34 },
  { month: 'Nov', events: 42 },
  { month: 'Dec', events: 48 },
]

const HALL_SHARE = [
  { name: 'Ballroom', value: 45 },
  { name: 'Pavilion', value: 30 },
  { name: 'Terrace', value: 25 },
]

const NAV_ITEMS: SidebarNavItem[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'halls', label: 'Banquet Halls', icon: <Building2 className="h-4 w-4" />, badge: 4 },
  { id: 'calendar', label: 'Schedule', icon: <CalendarDays className="h-4 w-4" /> },
  { id: 'staff', label: 'Team', icon: <Users className="h-4 w-4" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
]

const COLUMNS: TableColumn<HallRow>[] = [
  {
    key: 'hall',
    header: 'Venue Name',
    sortable: true,
    sortValue: (r) => r.hall,
    render: (r) => <span className="font-medium text-slate-900">{r.hall}</span>,
  },
  {
    key: 'wing',
    header: 'Location',
    sortable: true,
    sortValue: (r) => r.wing,
    render: (r) => r.wing,
  },
  {
    key: 'capacity',
    header: 'Max Guests',
    align: 'right',
    sortable: true,
    sortValue: (r) => r.capacity,
    render: (r) => `${r.capacity} guests`,
  },
  {
    key: 'status',
    header: 'Status',
    render: (r) => <StatusBadge status={r.status} />,
  },
]

export function AdminShowcase() {
  const [activeNav, setActiveNav] = useState('overview')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex min-h-[760px] bg-slate-50">
      <Sidebar
        variant="admin"
        brand={
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-champagne-400">
              AB
            </div>
            <span className="text-sm font-semibold text-slate-900">
              Aurelia Admin
            </span>
          </div>
        }
        items={NAV_ITEMS}
        activeId={activeNav}
        onSelect={setActiveNav}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((p) => !p)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        footer={
          <div className="text-xs text-slate-500">
            <p className="font-medium text-slate-700">Admin Workspace</p>
            <p className="mt-0.5">SaaS Light Theme</p>
          </div>
        }
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title="Operations Overview"
          subtitle="Clean SaaS light theme with Recharts & modular KPIs"
          onMenuClick={() => setMobileOpen(true)}
          rightSlot={
            <Button variant="primary" size="sm">
              + Add Venue
            </Button>
          }
        />

        <div className="space-y-6 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              title="Active Venues"
              value={12}
              delta={{ value: '+2', trend: 'up' }}
              subtitle="Across 3 estate wings"
              icon={<Building2 className="h-4 w-4" />}
            />
            <KpiCard
              title="Total Capacity"
              value="2,450"
              delta={{ value: '94%', trend: 'neutral' }}
              subtitle="Combined seated guests"
              icon={<Users className="h-4 w-4" />}
            />
            <KpiCard
              title="Scheduled Walkthroughs"
              value={28}
              delta={{ value: '+14%', trend: 'up' }}
              subtitle="Next 7 days"
              icon={<CalendarDays className="h-4 w-4" />}
            />
            <KpiCard
              title="Hall Readiness"
              value="98.4%"
              delta={{ value: '+0.8%', trend: 'up' }}
              subtitle="Inspection pass rate"
              icon={<LayoutDashboard className="h-4 w-4" />}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <ChartCard
              title="Venue Utilization Trend"
              subtitle="Sample monthly event volume"
              className="lg:col-span-2"
            >
              <AreaTrendChart
                data={MONTHLY_UTILIZATION}
                xKey="month"
                yKey="events"
              />
            </ChartCard>

            <ChartCard
              title="Space Distribution"
              subtitle="Allocation by venue type"
            >
              <DonutDistributionChart data={HALL_SHARE} />
            </ChartCard>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Table
                columns={COLUMNS}
                data={SAMPLE_ROWS}
                getRowKey={(r) => r.id}
              />
            </div>

            <ChartCard title="Monthly Comparison" subtitle="Bar chart component">
              <BarComparisonChart
                data={MONTHLY_UTILIZATION}
                xKey="month"
                yKey="events"
              />
            </ChartCard>
          </div>
        </div>
      </div>
    </div>
  )
}
