import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Clock } from 'lucide-react'
import { cn } from '../utils/cn'

export interface TimePickerProps {
  label?: string
  /** 24-hour string formatted as "HH:MM" (e.g., "18:30") */
  value?: string
  onChange: (time: string) => void
  placeholder?: string
  stepMinutes?: 15 | 30 | 60
  use12Hour?: boolean
  helperText?: string
  error?: string
  required?: boolean
  disabled?: boolean
  surface?: 'neutral' | 'luxury'
}

function formatDisplayTime(time24: string, use12Hour: boolean): string {
  const [hStr, mStr] = time24.split(':')
  const hour = Number(hStr)
  if (Number.isNaN(hour)) return time24
  if (!use12Hour) return time24

  const suffix = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 === 0 ? 12 : hour % 12
  return `${hour12}:${mStr} ${suffix}`
}

export function TimePicker({
  label,
  value = '',
  onChange,
  placeholder = 'Select time',
  stepMinutes = 30,
  use12Hour = true,
  helperText,
  error,
  required,
  disabled = false,
  surface = 'neutral',
}: TimePickerProps) {
  const id = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)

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

  const slots = useMemo(() => {
    const items: Array<{ value: string; label: string }> = []
    for (let minutes = 0; minutes < 24 * 60; minutes += stepMinutes) {
      const h = Math.floor(minutes / 60)
      const m = minutes % 60
      const val = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
      items.push({
        value: val,
        label: formatDisplayTime(val, use12Hour),
      })
    }
    return items
  }, [stepMinutes, use12Hour])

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

      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'flex h-10 w-full items-center gap-2 rounded-[var(--radius-control)] border px-3 text-left text-sm transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer',
          surface === 'luxury'
            ? 'border-ivory-300 bg-ivory-50 text-charcoal-900 focus:border-champagne-500 focus:ring-champagne-500/25'
            : 'border-slate-300 bg-white text-slate-900 focus:border-slate-900 focus:ring-slate-900/15',
          error && 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20',
        )}
      >
        <Clock className="h-4 w-4 shrink-0 text-slate-400" />
        <span className={value ? 'text-inherit' : 'text-slate-400'}>
          {value ? formatDisplayTime(value, use12Hour) : placeholder}
        </span>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-40 mt-1.5 max-h-60 w-full min-w-44 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
          {slots.map((slot) => {
            const active = slot.value === value
            return (
              <button
                key={slot.value}
                type="button"
                onClick={() => {
                  onChange(slot.value)
                  setOpen(false)
                }}
                className={cn(
                  'flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-sm transition-colors cursor-pointer',
                  active
                    ? surface === 'luxury'
                      ? 'bg-champagne-500 text-charcoal-950 font-semibold'
                      : 'bg-slate-900 text-white font-semibold'
                    : 'text-slate-700 hover:bg-slate-100',
                )}
              >
                <span>{slot.label}</span>
              </button>
            )
          })}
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
