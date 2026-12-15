import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '../utils/cn'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  helperText?: string
  error?: string
  leftIcon?: ReactNode
  rightAddon?: ReactNode
  surface?: 'neutral' | 'luxury'
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helperText,
      error,
      leftIcon,
      rightAddon,
      surface = 'neutral',
      required,
      id,
      className,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId()
    const inputId = id ?? generatedId

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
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
          {leftIcon && (
            <span className="pointer-events-none absolute left-3 text-slate-400">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            required={required}
            aria-invalid={Boolean(error)}
            className={cn(
              'h-10 w-full rounded-[var(--radius-control)] border px-3 text-sm transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60',
              surface === 'luxury'
                ? 'border-ivory-300 bg-ivory-50 text-charcoal-900 placeholder:text-charcoal-700/50 focus:border-champagne-500 focus:ring-champagne-500/25'
                : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-slate-900/15',
              error &&
                'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20',
              Boolean(leftIcon) && 'pl-9',
              Boolean(rightAddon) && 'pr-10',
              className,
            )}
            {...props}
          />

          {rightAddon && (
            <span className="absolute right-3 flex items-center text-slate-400">
              {rightAddon}
            </span>
          )}
        </div>

        {error ? (
          <p className="text-xs font-medium text-rose-600">{error}</p>
        ) : (
          helperText && <p className="text-xs text-slate-500">{helperText}</p>
        )}
      </div>
    )
  },
)

Input.displayName = 'Input'
