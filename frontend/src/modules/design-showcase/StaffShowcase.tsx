import { useState } from 'react'
import { Calendar, CheckCircle2, ClipboardList, Clock } from 'lucide-react'
import {
  Button,
  DatePicker,
  Select,
  Sidebar,
  StatusBadge,
  TimePicker,
  Topbar,
  useToast,
  type SidebarNavItem,
} from '@/design-system'

const STAFF_NAV: SidebarNavItem[] = [
  { id: 'calendar', label: 'Daily Calendar', icon: <Calendar className="h-4 w-4" />, badge: 3 },
  { id: 'tasks', label: 'Setup Checklists', icon: <ClipboardList className="h-4 w-4" /> },
  { id: 'shifts', label: 'Shift Handover', icon: <Clock className="h-4 w-4" /> },
]

const DAILY_SLOTS = [
  { id: '1', time: '09:00 AM', hall: 'Grand Aurelia Ballroom', task: 'Lighting & floral inspection', status: 'completed' as const },
  { id: '2', time: '02:30 PM', hall: 'Ivory Courtyard Pavilion', task: 'Audio soundcheck & seating layout', status: 'in_progress' as const },
  { id: '3', time: '06:00 PM', hall: 'Champagne Terrace', task: 'Evening reception readiness', status: 'pending' as const },
]

export function StaffShowcase() {
  const { toast } = useToast()
  const [activeNav, setActiveNav] = useState('calendar')
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date())
  const [selectedTime, setSelectedTime] = useState('14:30')
  const [selectedHall, setSelectedHall] = useState('pavilion')

  return (
    <div className="flex min-h-[680px] bg-stone-50">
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
        activeId={activeNav}
        onSelect={setActiveNav}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title="Today's Floor Schedule"
          subtitle="Minimal, calendar-focused staff workspace"
          rightSlot={
            <Button
              variant="primary"
              size="sm"
              className="bg-teal-600 hover:bg-teal-700"
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={() =>
                toast({
                  title: 'Shift Log Saved',
                  description: 'UI action triggered via Staff Dashboard.',
                  variant: 'success',
                })
              }
            >
              Mark Shift Ready
            </Button>
          }
        />

        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 lg:col-span-5">
            <h2 className="text-sm font-semibold text-stone-900">
              Quick Schedule Filter
            </h2>
            <DatePicker
              label="Select Date"
              value={selectedDate}
              onChange={setSelectedDate}
            />
            <TimePicker
              label="Inspection Time"
              value={selectedTime}
              onChange={setSelectedTime}
            />
            <Select
              label="Assigned Hall"
              value={selectedHall}
              onChange={(e) => setSelectedHall(e.target.value)}
              options={[
                { label: 'Grand Aurelia Ballroom', value: 'ballroom' },
                { label: 'Ivory Courtyard Pavilion', value: 'pavilion' },
                { label: 'Champagne Terrace', value: 'terrace' },
              ]}
            />
            <Button
              fullWidth
              variant="primary"
              className="bg-teal-600 hover:bg-teal-700"
              onClick={() =>
                toast({
                  title: 'Schedule Filtered',
                  description: `Showing tasks for ${selectedTime}`,
                  variant: 'info',
                })
              }
            >
              Apply Schedule View
            </Button>
          </div>

          <div className="space-y-3 lg:col-span-7">
            <h2 className="text-sm font-semibold text-stone-900">
              Chronological Run Sheet
            </h2>
            {DAILY_SLOTS.map((slot) => (
              <div
                key={slot.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4"
              >
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-stone-100 px-3 py-2 text-xs font-semibold text-stone-800">
                    {slot.time}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-stone-900">
                      {slot.hall}
                    </p>
                    <p className="text-xs text-stone-500">{slot.task}</p>
                  </div>
                </div>
                <StatusBadge status={slot.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
