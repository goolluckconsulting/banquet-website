import { useCallback, useEffect, useState } from 'react'
import {
  Ban,
  CalendarCheck,
  CalendarDays,
  CreditCard,
  RefreshCw,
  Wallet,
} from 'lucide-react'
import {
  AreaTrendChart,
  BarComparisonChart,
  Button,
  ChartCard,
  DatePicker,
  DonutDistributionChart,
  KpiCard,
  Select,
  Skeleton,
} from '@/design-system'
import { bookingService } from '@/modules/bookings/bookingService'
import type { Hall } from '@/modules/bookings/types'
import { ApiError } from '@/types/api'
import { dashboardService } from './dashboardService'
import type { AdminDashboardData } from './types'

function toIsoDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function AdminDashboardView() {
  const [data, setData] = useState<AdminDashboardData | null>(null)
  const [halls, setHalls] = useState<Hall[]>([])
  const [hallId, setHallId] = useState('')
  const [dateFrom, setDateFrom] = useState<Date | null>(null)
  const [dateTo, setDateTo] = useState<Date | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [dash, hallList] = await Promise.all([
        dashboardService.getAdminDashboard({
          date_from: dateFrom ? toIsoDate(dateFrom) : undefined,
          date_to: dateTo ? toIsoDate(dateTo) : undefined,
          hall_id: hallId || undefined,
        }),
        bookingService.listHalls(),
      ])
      setData(dash)
      setHalls(hallList)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to load admin dashboard metrics.',
      )
    } finally {
      setLoading(false)
    }
  }, [dateFrom, dateTo, hallId])

  useEffect(() => {
    void loadDashboard()
  }, [loadDashboard])

  const kpis = data?.kpis

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
          <DatePicker
            label="From Date"
            value={dateFrom}
            onChange={setDateFrom}
            placeholder="All start dates"
          />
          <DatePicker
            label="To Date"
            value={dateTo}
            onChange={setDateTo}
            placeholder="All end dates"
          />
          <Select
            label="Banquet Hall"
            value={hallId}
            onChange={(e) => setHallId(e.target.value)}
            options={[
              { label: 'All Halls', value: '' },
              ...halls.map((h) => ({ label: h.name, value: h.id })),
            ]}
          />
        </div>

        <Button
          variant="outline"
          size="md"
          leftIcon={<RefreshCw className="h-4 w-4" />}
          onClick={() => void loadDashboard()}
        >
          Refresh
        </Button>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={() => void loadDashboard()}>
            Retry
          </Button>
        </div>
      )}

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          loading={loading}
          title="Total Booking Value"
          value={kpis ? `₹${kpis.total_booking_value.toLocaleString()}` : '—'}
          icon={<Wallet className="h-4 w-4" />}
        />
        <KpiCard
          loading={loading}
          title="Total Collections"
          value={kpis ? `₹${kpis.total_collections.toLocaleString()}` : '—'}
          icon={<CreditCard className="h-4 w-4" />}
        />
        <KpiCard
          loading={loading}
          title="Pending Payments"
          value={kpis ? `₹${kpis.pending_payments.toLocaleString()}` : '—'}
          icon={<Wallet className="h-4 w-4" />}
        />
        <KpiCard
          loading={loading}
          title="Total Bookings"
          value={kpis ? kpis.total_bookings : '—'}
          icon={<CalendarDays className="h-4 w-4" />}
        />
        <KpiCard
          loading={loading}
          title="Upcoming Events"
          value={kpis ? kpis.upcoming_events : '—'}
          icon={<CalendarCheck className="h-4 w-4" />}
        />
        <KpiCard
          loading={loading}
          title="Cancelled Bookings"
          value={kpis ? kpis.cancelled_bookings : '—'}
          icon={<Ban className="h-4 w-4" />}
        />
      </div>

      {loading && !data ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      ) : (
        data && (
          <>
            {/* Row 1: Daily Collections & Monthly Revenue */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <ChartCard
                title="Daily Collections"
                subtitle="Actual payments received per day"
              >
                <AreaTrendChart
                  data={data.daily_collections as unknown as Record<string, unknown>[]}
                  xKey="label"
                  yKey="amount"
                />
              </ChartCard>

              <ChartCard
                title="Monthly Revenue"
                subtitle="Collections aggregated by month"
              >
                <BarComparisonChart
                  data={data.monthly_revenue as unknown as Record<string, unknown>[]}
                  xKey="label"
                  yKey="amount"
                />
              </ChartCard>
            </div>

            {/* Row 2: Yearly Revenue, Payment Method Distribution, Booking Trends */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <ChartCard
                title="Yearly Revenue"
                subtitle="Annual collection totals"
              >
                <BarComparisonChart
                  data={data.yearly_revenue as unknown as Record<string, unknown>[]}
                  xKey="label"
                  yKey="amount"
                />
              </ChartCard>

              <ChartCard
                title="Payment Method Distribution"
                subtitle="CASH · PERSONAL_UPI · BANK_TRANSFER"
              >
                <DonutDistributionChart
                  data={data.payment_method_distribution.map((p) => ({
                    name: p.label,
                    value: p.amount,
                  }))}
                />
              </ChartCard>

              <ChartCard
                title="Booking Trends"
                subtitle="Active bookings by event month"
              >
                <AreaTrendChart
                  data={data.booking_trends as unknown as Record<string, unknown>[]}
                  xKey="label"
                  yKey="count"
                />
              </ChartCard>
            </div>

            {/* Row 3: Occupancy Statistics & Expense Summary */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <ChartCard
                title="Hall Occupancy Statistics"
                subtitle="Total booked hours per banquet hall"
              >
                <BarComparisonChart
                  data={data.occupancy_stats as unknown as Record<string, unknown>[]}
                  xKey="hall_name"
                  yKey="occupied_hours"
                />
              </ChartCard>

              <ChartCard
                title="Operating Expense Summary"
                subtitle="Separate from payment collections"
              >
                <BarComparisonChart
                  data={data.expense_summary as unknown as Record<string, unknown>[]}
                  xKey="label"
                  yKey="amount"
                />
              </ChartCard>
            </div>
          </>
        )
      )}
    </div>
  )
}
