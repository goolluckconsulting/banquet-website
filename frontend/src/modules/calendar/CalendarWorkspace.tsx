import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Users,
} from 'lucide-react'
import {
  Button,
  Select,
  Skeleton,
  StatusBadge,
  cn,
  useToast,
} from '@/design-system'
import {
  BookingDetailModal,
  mapBookingStatusToBadge,
} from '@/modules/bookings/BookingDetailModal'
import {
  BookingFormModal,
  type InitialBookingSlot,
} from '@/modules/bookings/BookingFormModal'
import { bookingService } from '@/modules/bookings/bookingService'
import type { Booking, BookingStatus, Customer, Hall } from '@/modules/bookings/types'
import { ApiError } from '@/types/api'
import { calendarService } from './calendarService'
import type { CalendarEvent, HallAvailability } from './types'

type CalendarViewMode = 'month' | 'week' | 'day'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function toIsoDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

function startOfWeek(date: Date): Date {
  return addDays(date, -date.getDay())
}

function eventPillClass(status: BookingStatus): string {
  switch (status) {
    case 'CONFIRMED':
      return 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
    case 'TENTATIVE':
      return 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
    case 'CANCELLED':
      return 'border-rose-200 bg-rose-50/70 text-rose-700 line-through opacity-75 hover:bg-rose-100'
    case 'COMPLETED':
      return 'border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100'
    case 'ENQUIRY':
    default:
      return 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
  }
}

export function CalendarWorkspace() {
  const { toast } = useToast()

  const [viewMode, setViewMode] = useState<CalendarViewMode>('month')
  const [cursorDate, setCursorDate] = useState<Date>(() => new Date())
  const [selectedHallId, setSelectedHallId] = useState<string>('')
  const [includeCancelled, setIncludeCancelled] = useState(true)

  const [halls, setHalls] = useState<Hall[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [availability, setAvailability] = useState<HallAvailability | null>(null)
  const [loading, setLoading] = useState(true)

  const [formOpen, setFormOpen] = useState(false)
  const [initialSlot, setInitialSlot] = useState<InitialBookingSlot | null>(null)
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null)
  const [viewingBooking, setViewingBooking] = useState<Booking | null>(null)

  // Compute visible date range for API query
  const { rangeStart, rangeEnd } = useMemo(() => {
    if (viewMode === 'day') {
      return { rangeStart: cursorDate, rangeEnd: cursorDate }
    }
    if (viewMode === 'week') {
      const start = startOfWeek(cursorDate)
      return { rangeStart: start, rangeEnd: addDays(start, 6) }
    }
    const firstOfMonth = new Date(cursorDate.getFullYear(), cursorDate.getMonth(), 1)
    const lastOfMonth = new Date(cursorDate.getFullYear(), cursorDate.getMonth() + 1, 0)
    return {
      rangeStart: startOfWeek(firstOfMonth),
      rangeEnd: addDays(startOfWeek(lastOfMonth), 6),
    }
  }, [cursorDate, viewMode])

  const loadCalendarData = useCallback(async () => {
    setLoading(true)
    try {
      const [hList, cList, evList] = await Promise.all([
        bookingService.listHalls(),
        bookingService.listCustomers(),
        calendarService.getEvents({
          date_from: toIsoDate(rangeStart),
          date_to: toIsoDate(rangeEnd),
          hall_id: selectedHallId || undefined,
          include_cancelled: includeCancelled,
        }),
      ])
      setHalls(hList)
      setCustomers(cList)
      setEvents(evList)

      const targetHall = selectedHallId || hList[0]?.id
      if (targetHall) {
        const avail = await calendarService.getAvailability(
          targetHall,
          toIsoDate(cursorDate),
        )
        setAvailability(avail)
      } else {
        setAvailability(null)
      }
    } catch (err) {
      toast({
        title: 'Failed to load calendar',
        description: err instanceof ApiError ? err.message : 'Backend error',
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }, [cursorDate, includeCancelled, rangeEnd, rangeStart, selectedHallId, toast])

  useEffect(() => {
    void loadCalendarData()
  }, [loadCalendarData])

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>()
    for (const ev of events) {
      const list = map.get(ev.event_date) ?? []
      list.push(ev)
      map.set(ev.event_date, list)
    }
    return map
  }, [events])

  const handleOpenBookingDetail = async (eventId: string) => {
    try {
      const full = await bookingService.getBooking(eventId)
      setViewingBooking(full)
    } catch (err) {
      toast({
        title: 'Could not load booking details',
        description: err instanceof ApiError ? err.message : 'Error',
        variant: 'error',
      })
    }
  }

  const openQuickCreate = (
    date: Date,
    startTime = '17:00',
    endTime = '23:00',
  ) => {
    setEditingBooking(null)
    setInitialSlot({
      hallId: selectedHallId || halls[0]?.id,
      eventDate: date,
      startTime,
      endTime,
    })
    setFormOpen(true)
  }

  const stepCursor = (direction: -1 | 1) => {
    if (viewMode === 'day') {
      setCursorDate((d) => addDays(d, direction))
    } else if (viewMode === 'week') {
      setCursorDate((d) => addDays(d, direction * 7))
    } else {
      setCursorDate(
        (d) => new Date(d.getFullYear(), d.getMonth() + direction, 1),
      )
    }
  }

  const headerTitle = useMemo(() => {
    if (viewMode === 'day') {
      return cursorDate.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    }
    if (viewMode === 'week') {
      return `${rangeStart.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })} – ${rangeEnd.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })}`
    }
    return cursorDate.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    })
  }, [cursorDate, rangeEnd, rangeStart, viewMode])

  const monthDays = useMemo(() => {
    const days: Date[] = []
    let curr = new Date(rangeStart)
    while (curr <= rangeEnd) {
      days.push(new Date(curr))
      curr = addDays(curr, 1)
    }
    return days
  }, [rangeEnd, rangeStart])

  const weekDays = useMemo(() => {
    const start = startOfWeek(cursorDate)
    return Array.from({ length: 7 }, (_, i) => addDays(start, i))
  }, [cursorDate])

  const selectedDayEvents = eventsByDate.get(toIsoDate(cursorDate)) ?? []
  const activeAvailabilityHallName =
    halls.find((h) => h.id === (selectedHallId || halls[0]?.id))?.name ?? 'Hall'

  return (
    <div className="space-y-5">
      {/* Calendar Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => stepCursor(-1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCursorDate(new Date())}
          >
            Today
          </Button>
          <Button variant="outline" size="sm" onClick={() => stepCursor(1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <h2 className="ml-2 text-base font-semibold text-slate-900">
            {headerTitle}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-56">
            <Select
              value={selectedHallId}
              onChange={(e) => setSelectedHallId(e.target.value)}
              options={[
                { label: 'All Banquet Halls', value: '' },
                ...halls.map((h) => ({ label: h.name, value: h.id })),
              ]}
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={includeCancelled}
              onChange={(e) => setIncludeCancelled(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>Show Cancelled</span>
          </label>

          <div className="flex rounded-xl bg-slate-100 p-1">
            {(['month', 'week', 'day'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer',
                  viewMode === mode
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900',
                )}
              >
                {mode}
              </button>
            ))}
          </div>

          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => openQuickCreate(cursorDate)}
          >
            New Booking
          </Button>
        </div>
      </div>

      {/* Status Legend */}
      <div className="flex flex-wrap items-center gap-4 px-1 text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Confirmed (Blocked)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Tentative (Timed Hold)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Cancelled (Released)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-400" /> Enquiry
        </span>
      </div>

      {loading ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : (
        <>
          {/* MONTHLY VIEW */}
          {viewMode === 'month' && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-semibold text-slate-500">
                {WEEKDAYS.map((d) => (
                  <div key={d} className="py-2.5">
                    {d}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
                {monthDays.map((day) => {
                  const iso = toIsoDate(day)
                  const dayEvents = eventsByDate.get(iso) ?? []
                  const isCurrentMonth = day.getMonth() === cursorDate.getMonth()
                  const isSelected = iso === toIsoDate(cursorDate)
                  const isToday = iso === toIsoDate(new Date())

                  return (
                    <div
                      key={iso}
                      onClick={() => {
                        setCursorDate(day)
                        setViewMode('day')
                      }}
                      className={cn(
                        'min-h-28 p-2 transition-colors hover:bg-slate-50 cursor-pointer',
                        !isCurrentMonth && 'bg-slate-50/50 text-slate-400',
                        isSelected && 'ring-2 ring-inset ring-slate-900/20',
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={cn(
                            'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold',
                            isToday
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-700',
                          )}
                        >
                          {day.getDate()}
                        </span>
                        {dayEvents.length === 0 && isCurrentMonth && (
                          <span className="text-[10px] font-medium text-emerald-600">
                            Open
                          </span>
                        )}
                      </div>

                      <div className="mt-1.5 space-y-1">
                        {dayEvents.slice(0, 3).map((ev) => (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              void handleOpenBookingDetail(ev.id)
                            }}
                            className={cn(
                              'block w-full truncate rounded-md border px-1.5 py-0.5 text-left text-[11px] font-medium cursor-pointer',
                              eventPillClass(ev.status),
                            )}
                          >
                            {ev.start_time.slice(0, 5)} {ev.customer_name}
                          </button>
                        ))}
                        {dayEvents.length > 3 && (
                          <p className="px-1 text-[10px] font-semibold text-slate-500">
                            +{dayEvents.length - 3} more
                          </p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* WEEKLY VIEW */}
          {viewMode === 'week' && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-7">
              {weekDays.map((day) => {
                const iso = toIsoDate(day)
                const dayEvents = eventsByDate.get(iso) ?? []
                const isToday = iso === toIsoDate(new Date())

                return (
                  <div
                    key={iso}
                    className="flex flex-col rounded-2xl border border-slate-200 bg-white p-3"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div>
                        <p className="text-[11px] font-semibold uppercase text-slate-400">
                          {WEEKDAYS[day.getDay()]}
                        </p>
                        <p
                          className={cn(
                            'text-sm font-bold',
                            isToday ? 'text-amber-600' : 'text-slate-900',
                          )}
                        >
                          {day.getDate()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openQuickCreate(day)}
                        title="Create booking on this date"
                        className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2.5 flex-1 space-y-2">
                      {dayEvents.length === 0 ? (
                        <p className="py-4 text-center text-xs text-emerald-600">
                          All slots open
                        </p>
                      ) : (
                        dayEvents.map((ev) => (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => void handleOpenBookingDetail(ev.id)}
                            className={cn(
                              'w-full rounded-xl border p-2 text-left text-xs transition-colors cursor-pointer',
                              eventPillClass(ev.status),
                            )}
                          >
                            <p className="font-semibold">
                              {ev.start_time.slice(0, 5)}–{ev.end_time.slice(0, 5)}
                            </p>
                            <p className="truncate font-medium">
                              {ev.customer_name}
                            </p>
                            <p className="truncate text-[10px] opacity-80">
                              {ev.hall_name}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* DAILY VIEW + AVAILABLE SLOTS */}
          {viewMode === 'day' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-7">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Scheduled Events ({selectedDayEvents.length})
                  </h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setViewMode('month')}
                  >
                    Back to Month
                  </Button>
                </div>

                {selectedDayEvents.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                    No bookings scheduled for this date.
                  </div>
                ) : (
                  selectedDayEvents.map((ev) => (
                    <div
                      key={ev.id}
                      onClick={() => void handleOpenBookingDetail(ev.id)}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 cursor-pointer"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">
                            {ev.booking_number}
                          </span>
                          <span className="text-xs text-slate-500">
                            &middot; {ev.event_type}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-slate-800">
                          {ev.customer_name} ({ev.customer_mobile})
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {ev.start_time.slice(0, 5)} – {ev.end_time.slice(0, 5)}
                          </span>
                          <span className="flex items-center gap-1">
                            <CalendarIcon className="h-3.5 w-3.5" />
                            {ev.hall_name}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" />
                            {ev.guest_count} guests
                          </span>
                        </div>
                        {ev.status === 'TENTATIVE' && ev.tentative_expires_at && (
                          <p className="text-[11px] font-medium text-amber-700">
                            Hold expires:{' '}
                            {new Date(ev.tentative_expires_at).toLocaleString()}
                          </p>
                        )}
                      </div>

                      <StatusBadge
                        status={mapBookingStatusToBadge(ev.status)}
                        label={ev.status}
                      />
                    </div>
                  ))
                )}
              </div>

              {/* Backend-checked Available Time Slots */}
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Available Time Slots
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Live backend availability for{' '}
                    <span className="font-semibold text-slate-700">
                      {activeAvailabilityHallName}
                    </span>{' '}
                    on {toIsoDate(cursorDate)}
                  </p>
                </div>

                {!availability || availability.available_slots.length === 0 ? (
                  <p className="rounded-xl bg-rose-50 p-4 text-xs font-medium text-rose-700">
                    No available windows remaining on this date for this hall.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {availability.available_slots.map((slot) => (
                      <div
                        key={`${slot.start_time}-${slot.end_time}`}
                        className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-emerald-900">
                            {slot.start_time.slice(0, 5)} –{' '}
                            {slot.end_time.slice(0, 5)}
                          </p>
                          <p className="text-[11px] text-emerald-700">
                            Available window
                          </p>
                        </div>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() =>
                            openQuickCreate(
                              cursorDate,
                              slot.start_time.slice(0, 5),
                              slot.end_time.slice(0, 5),
                            )
                          }
                        >
                          Book Slot
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      <BookingFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        halls={halls}
        customers={customers}
        editingBooking={editingBooking}
        initialSlot={initialSlot}
        onSaved={() => void loadCalendarData()}
      />

      <BookingDetailModal
        booking={viewingBooking}
        onClose={() => setViewingBooking(null)}
        onEdit={(b) => {
          setEditingBooking(b)
          setFormOpen(true)
        }}
      />
    </div>
  )
}
