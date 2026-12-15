import { Check, MessageCircle, Phone } from 'lucide-react'
import { Button, cn } from '@/design-system'
import { Reveal, StaggerGroup, StaggerItem } from '../components/MotionPrimitives'
import { SectionHeader } from '../components/SectionHeader'
import { BUSINESS_INFO, PACKAGES, type PublicRoute } from '../data/banquetConfig'
import { usePageSeo } from '../hooks/usePageSeo'

export function PackagesPage({ onNavigate }: { onNavigate: (route: PublicRoute) => void }) {
  usePageSeo({
    title: 'Packages',
    description:
      'Explore customizable celebration packages for intimate soirées, signature weddings, and full-estate buyouts.',
  })

  const whatsappUrl = `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
    BUSINESS_INFO.whatsappMessage,
  )}`

  return (
    <div className="mx-auto max-w-6xl space-y-14 px-6 py-14 sm:py-20">
      <Reveal>
        <SectionHeader
          eyebrow="Venue Tiers"
          title="Celebration Packages"
          subtitle="Every package is tailored around your guest count, menu preferences, and date. Call our venue desk directly for custom pricing."
        />
      </Reveal>

      <StaggerGroup className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {PACKAGES.map((pkg) => (
          <StaggerItem key={pkg.id} className="flex">
            <article
            key={pkg.id}
            className={cn(
              'flex flex-col justify-between border p-7 transition-shadow',
              pkg.featured
                ? 'border-champagne-400 bg-charcoal-900 text-ivory-100 shadow-[var(--shadow-luxury)]'
                : 'border-ivory-300 bg-ivory-50 text-charcoal-900 shadow-[var(--shadow-soft)]',
            )}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    'text-xs font-semibold uppercase tracking-widest',
                    pkg.featured ? 'text-champagne-300' : 'text-champagne-700',
                  )}
                >
                  {pkg.guestRange}
                </span>
                {pkg.featured && (
                  <span className="border border-champagne-400/50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-champagne-200">
                    Recommended
                  </span>
                )}
              </div>

              <h3 className="mt-3 font-serif text-3xl font-semibold">
                {pkg.name}
              </h3>
              <p
                className={cn(
                  'mt-1 text-xs',
                  pkg.featured ? 'text-ivory-200/80' : 'text-charcoal-700',
                )}
              >
                {pkg.subtitle}
              </p>

              <p
                className={cn(
                  'mt-4 border-l-2 pl-3 text-xs font-medium',
                  pkg.featured
                    ? 'border-champagne-400 text-champagne-200'
                    : 'border-champagne-600 text-charcoal-800',
                )}
              >
                Ideal for: {pkg.idealFor}
              </p>

              <ul className="mt-6 space-y-3 text-sm">
                {pkg.inclusions.map((inc) => (
                  <li key={inc} className="flex items-start gap-2.5">
                    <Check
                      className={cn(
                        'mt-0.5 h-4 w-4 shrink-0',
                        pkg.featured ? 'text-champagne-400' : 'text-champagne-600',
                      )}
                    />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 space-y-2.5">
              <a href={BUSINESS_INFO.phoneHref} className="block">
                <Button
                  variant={pkg.featured ? 'gold' : 'primary'}
                  className="rounded-sm"
                  fullWidth
                  leftIcon={<Phone className="h-4 w-4" />}
                >
                  Call for Custom Quote
                </Button>
              </a>
              <Button
                variant="outline"
                fullWidth
                className={
                  pkg.featured
                    ? 'rounded-sm border-charcoal-700 bg-charcoal-800 text-ivory-100 hover:bg-charcoal-700'
                    : 'rounded-sm'
                }
                onClick={() => onNavigate('/contact')}
              >
                Send Enquiry
              </Button>
            </div>
            </article>
          </StaggerItem>
        ))}
      </StaggerGroup>

      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-4 border border-ivory-300 bg-ivory-50 p-6">
        <div>
          <h4 className="font-serif text-xl font-semibold text-charcoal-900">
            Prefer WhatsApp or a Direct Walkthrough?
          </h4>
          <p className="mt-1 text-sm text-charcoal-700">
            Our planners share sample menus and date availability directly with
            you—no automated checkout.
          </p>
        </div>
        <a href={whatsappUrl} target="_blank" rel="noreferrer">
          <Button
            variant="outline"
            className="rounded-sm"
            leftIcon={<MessageCircle className="h-4 w-4 text-emerald-600" />}
          >
            Chat on WhatsApp
          </Button>
        </a>
      </div>
      </Reveal>
    </div>
  )
}
