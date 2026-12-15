import { cn } from '@/design-system'

interface SectionHeaderProps {
  eyebrow?: string
  title: string
  subtitle?: string
  align?: 'left' | 'center'
  dark?: boolean
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  dark = false,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        'space-y-3',
        align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl text-left',
      )}
    >
      {eyebrow && (
        <p
          className={cn(
            'text-xs font-semibold uppercase tracking-[0.22em]',
            dark ? 'text-champagne-300' : 'text-champagne-700',
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          'font-serif text-3xl font-semibold leading-tight sm:text-4xl',
          dark ? 'text-ivory-50' : 'text-charcoal-900',
        )}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={cn(
            'text-sm leading-relaxed sm:text-base',
            dark ? 'text-ivory-200/80' : 'text-charcoal-700',
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  )
}
