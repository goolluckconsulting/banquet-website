import type { ReactNode } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { chartColors } from '../tokens'
import { cn } from '../utils/cn'

export interface ChartCardProps {
  title: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}

export function ChartCard({
  title,
  subtitle,
  action,
  children,
  className,
}: ChartCardProps) {
  return (
    <section
      className={cn(
        'rounded-[var(--radius-card)] border border-slate-200 bg-white p-5 shadow-[var(--shadow-soft)]',
        className,
      )}
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        {action}
      </div>
      <div className="h-64 w-full">{children}</div>
    </section>
  )
}

export interface AreaTrendChartProps<T extends Record<string, unknown>> {
  data: T[]
  xKey: string
  yKey: string
  color?: string
}

export function AreaTrendChart<T extends Record<string, unknown>>({
  data,
  xKey,
  yKey,
  color = chartColors.primary,
}: AreaTrendChartProps<T>) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="dsAreaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.28} />
            <stop offset="95%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
        <XAxis
          dataKey={xKey}
          tick={{ fontSize: 12, fill: '#64748B' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 12, fill: '#64748B' }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            borderRadius: '0.75rem',
            borderColor: '#E2E8F0',
            fontSize: '0.75rem',
          }}
        />
        <Area
          type="monotone"
          dataKey={yKey}
          stroke={color}
          strokeWidth={2}
          fill="url(#dsAreaFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export interface BarComparisonChartProps<T extends Record<string, unknown>> {
  data: T[]
  xKey: string
  yKey: string
  color?: string
}

export function BarComparisonChart<T extends Record<string, unknown>>({
  data,
  xKey,
  yKey,
  color = chartColors.secondary,
}: BarComparisonChartProps<T>) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
        <XAxis
          dataKey={xKey}
          tick={{ fontSize: 12, fill: '#64748B' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 12, fill: '#64748B' }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            borderRadius: '0.75rem',
            borderColor: '#E2E8F0',
            fontSize: '0.75rem',
          }}
        />
        <Bar dataKey={yKey} fill={color} radius={[6, 6, 0, 0]} maxBarSize={42} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export interface DonutSlice {
  name: string
  value: number
  color?: string
}

const DEFAULT_DONUT_PALETTE = [
  chartColors.primary,
  chartColors.secondary,
  chartColors.teal,
  chartColors.slate,
]

export function DonutDistributionChart({ data }: { data: DonutSlice[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius="58%"
          outerRadius="82%"
          paddingAngle={3}
        >
          {data.map((entry, idx) => (
            <Cell
              key={entry.name}
              fill={
                entry.color ??
                DEFAULT_DONUT_PALETTE[idx % DEFAULT_DONUT_PALETTE.length]
              }
            />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            borderRadius: '0.75rem',
            borderColor: '#E2E8F0',
            fontSize: '0.75rem',
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
