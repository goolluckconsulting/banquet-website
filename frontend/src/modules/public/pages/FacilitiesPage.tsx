import { Check, Maximize2, Phone, Users } from 'lucide-react'
import { Button } from '@/design-system'
import { ImageReveal, Reveal } from '../components/MotionPrimitives'
import { SectionHeader } from '../components/SectionHeader'
import { BUSINESS_INFO, FACILITIES, type PublicRoute } from '../data/banquetConfig'
import { usePageSeo } from '../hooks/usePageSeo'

export function FacilitiesPage({ onNavigate }: { onNavigate: (route: PublicRoute) => void }) {
  usePageSeo({
    title: 'Facilities & Venues',
    description:
      'Explore our pillar-less Grand Ballroom, Ivory Courtyard Pavilion, Champagne Sky Terrace, and Private Bridal Suites.',
  })

  return (
    <div className="mx-auto max-w-6xl space-y-14 px-6 py-14 sm:py-20">
      <SectionHeader
        eyebrow="Spaces &amp; Amenities"
        title="Designed for Effortless Grandeur"
        subtitle="Each venue is equipped with independent entry foyers, climate control, dedicated power backup, and backstage service corridors."
      />

      <div className="space-y-10">
        {FACILITIES.map((facility, idx) => (
          <article
            key={facility.id}
            className="grid grid-cols-1 items-center gap-8 border-t border-ivory-300 pt-10 lg:grid-cols-12"
          >
            <ImageReveal
              className={
                idx % 2 === 1
                  ? 'overflow-hidden lg:order-2 lg:col-span-6'
                  : 'overflow-hidden lg:col-span-6'
              }
            >
              <img
                src={facility.image}
                alt={facility.name}
                loading="lazy"
                decoding="async"
                className="h-72 w-full object-cover transition-transform duration-700 hover:scale-[1.03] sm:h-80"
              />
            </ImageReveal>

            <Reveal delay={0.1} className="space-y-4 lg:col-span-6">
              <span className="text-xs font-semibold uppercase tracking-widest text-champagne-700">
                {facility.subtitle}
              </span>
              <h3 className="font-serif text-3xl font-semibold text-charcoal-900">
                {facility.name}
              </h3>

              <div className="flex flex-wrap gap-4 text-xs font-medium text-charcoal-800">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ivory-200 px-3 py-1">
                  <Users className="h-3.5 w-3.5 text-champagne-700" />
                  {facility.capacity}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ivory-200 px-3 py-1">
                  <Maximize2 className="h-3.5 w-3.5 text-champagne-700" />
                  {facility.area}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-charcoal-700">
                {facility.description}
              </p>

              <ul className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                {facility.highlights.map((h) => (
                  <li
                    key={h}
                    className="flex items-center gap-2 text-xs font-medium text-charcoal-800"
                  >
                    <Check className="h-3.5 w-3.5 text-champagne-600" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-3 pt-2">
                <a href={BUSINESS_INFO.phoneHref}>
                  <Button variant="gold" size="sm" leftIcon={<Phone className="h-3.5 w-3.5" />}>
                    Enquire by Phone
                  </Button>
                </a>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onNavigate('/contact')}
                >
                  Request Walkthrough
                </Button>
              </div>
            </Reveal>
          </article>
        ))}
      </div>
    </div>
  )
}
