import { Check, Phone } from 'lucide-react'
import { Button } from '@/design-system'
import { Reveal, StaggerGroup, StaggerItem } from '../components/MotionPrimitives'
import { SectionHeader } from '../components/SectionHeader'
import { BUSINESS_INFO, SERVICES, type PublicRoute } from '../data/banquetConfig'
import { usePageSeo } from '../hooks/usePageSeo'

export function ServicesPage({ onNavigate }: { onNavigate: (route: PublicRoute) => void }) {
  usePageSeo({
    title: 'Services',
    description:
      'Bespoke culinary catering, floral and architectural decor, concert-grade audio-visuals, and valet concierge services.',
  })

  return (
    <div className="mx-auto max-w-6xl space-y-14 px-6 py-14 sm:py-20">
      <Reveal>
        <SectionHeader
          eyebrow="In-House Excellence"
          title="Bespoke Banquet Services"
          subtitle="Our specialized culinary, decor, and production teams collaborate directly with your family to deliver a cohesive celebration."
        />
      </Reveal>

      <StaggerGroup className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {SERVICES.map((service) => (
          <StaggerItem key={service.id} className="flex">
            <article
              className="flex w-full flex-col justify-between rounded-2xl border border-ivory-300 bg-ivory-50 p-7 shadow-[var(--shadow-soft)]"
            >
            <div>
              <h3 className="font-serif text-2xl font-semibold text-charcoal-900">
                {service.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-charcoal-700">
                {service.summary}
              </p>
              <ul className="mt-5 space-y-2.5 border-t border-ivory-200 pt-4">
                {service.details.map((detail) => (
                  <li
                    key={detail}
                    className="flex items-start gap-2.5 text-sm text-charcoal-800"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-champagne-600" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
            </article>
          </StaggerItem>
        ))}
      </StaggerGroup>

      <Reveal>
        <div className="rounded-2xl border border-ivory-300 bg-charcoal-900 p-8 text-center text-ivory-100">
        <h3 className="font-serif text-2xl font-semibold sm:text-3xl">
          Customizing Services for Your Event?
        </h3>
        <p className="mx-auto mt-2 max-w-xl text-sm text-ivory-200/80">
          Speak directly with our hospitality planners to tailor menus, floral
          palettes, and stage setups to your exact traditions.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href={BUSINESS_INFO.phoneHref}>
            <Button variant="gold" leftIcon={<Phone className="h-4 w-4" />}>
              Call {BUSINESS_INFO.phoneDisplay}
            </Button>
          </a>
          <Button
            variant="outline"
            className="border-charcoal-700 bg-charcoal-800 text-ivory-100 hover:bg-charcoal-700"
            onClick={() => onNavigate('/packages')}
          >
            View Packages
          </Button>
        </div>
      </div>
      </Reveal>
    </div>
  )
}
