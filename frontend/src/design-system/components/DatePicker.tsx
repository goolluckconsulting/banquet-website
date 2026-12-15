import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { cn } from '../utils/cn'

export interface DatePickerProps {
  label?: string
  value?: Date | null
  onChange: (date: Date | null) => void
  placeholder?: string
  minDate?: Date
  maxDate?: Date
  helperText?: string
  error?: string
  required?: boolean
  disabled?: boolean
  clearable?: boolean
  surface?: 'neutral' | 'luxury'
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function DatePicker({
  label,
  value = null,
  onChange,
  placeholder = 'Select date',
  minDate,
  maxDate,
  helperText,
  error,
  required,
  disabled = false,
  clearable = true,
  surface = 'neutral',
}: DatePickerProps) {
  const id = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [viewDate, setViewDate] = useState<Date>(() => value ?? new Date())

  useEffect(() => {
    if (value) {
      setViewDate(value)
    }
  }, [value])

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const calendarDays = useMemo(() => {
    const year = viewDate.getFullYear()
    const month = viewDate.getMonth()
    const firstDayOfMonth = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const cells: Array<Date | null> = []
    for (let i = 0; i < firstDayOfMonth; i++) {
      cells.push(null)
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(new Date(year, month, day))
    }
    return cells
  }, [viewDate])

  const isDateDisabled = (day: Date): boolean => {
    if (minDate) {
      const min = new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate())
      if (day < min) return true
    }
    if (maxDate) {
      const max = new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate())
      if (day > max) return true
    }
    return false
  }

  const today = new Date()

  return (
    <div ref={containerRef} className="relative w-full space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className={cn(
            'block text-sm font-medium',
            surface === 'luxury' ? 'text-charcoal-800' : 'text-slate-700',
          )}
        >
          {label}
          {required && <span className="ml-1 text-rose-500">*</span>}
        </label>
      )}

      <div className="relative flex items-center">
        <button
          id={id}
          type="button"
          disabled={disabled}
          onClick={() => setOpen((prev) => !prev)}
          className={cn(
            'flex h-10 w-full items-center justify-between rounded-[var(--radius-control)] border px-3 text-left text-sm transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer',
            surface === 'luxury'
              ? 'border-ivory-300 bg-ivory-50 text-charcoal-900 focus:border-champagne-500 focus:ring-champagne-500/25'
              : 'border-slate-300 bg-white text-slate-900 focus:border-slate-900 focus:ring-slate-900/15',
            error && 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20',
          )}
        >
          <span className="flex items-center gap-2 truncate">
            <CalendarIcon className="h-4 w-4 shrink-0 text-slate-400" />
            <span className={value ? 'text-inherit' : 'text-slate-400'}>
              {value ? formatDate(value) : placeholder}
            </span>
          </span>
        </button>

        {clearable && value && !disabled && (
          <button
            type="button"
            aria-label="Clear date"
            onClick={() => onChange(null)}
            className="absolute right-2.5 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute left-0 top-full z-40 mt-1.5 w-72 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xl">
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() =>
                setViewDate(
                  new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1),
                )
              }
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-semibold text-slate-900">
              {MONTHS[viewDate.getMonth()]} {viewDate.getFullYear()}
            </span>
            <button
              type="button"
              onClick={() =>
                setViewDate(
                  new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1),
                )
              }
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-medium text-slate-400">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, index) => {
              if (!day) {
                return <div key={`empty-${index}`} />
              }

              const selected = value ? isSameDay(day, value) : false
              const isToday = isSameDay(day, today)
              const dayDisabled = isDateDisabled(day)

              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  disabled={dayDisabled}
                  onClick={() => {
                    onChange(day)
                    setOpen(false)
                  }}
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-colors cursor-pointer',
                    selected
                      ? surface === 'luxury'
                        ? 'bg-champagne-500 text-charcoal-950 font-semibold'
                        : 'bg-slate-900 text-white font-semibold'
                      : isToday
                        ? 'border border-champagne-400 text-slate-900 hover:bg-slate-100'
                        : 'text-slate-700 hover:bg-slate-100',
                    dayDisabled && 'pointer-events-none opacity-35',
                  )}
                >
                  {day.getDate()}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {error ? (
        <p className="text-xs font-medium text-rose-600">{error}</p>
      ) : (
        helperText && <p className="text-xs text-slate-500">{helperText}</p>
      )}
    </div>
  )
}
