import { Award, HeartHandshake, Building2, Phone } from 'lucide-react'
import { Button } from '@/design-system'
import { ImageReveal, Reveal, StaggerGroup, StaggerItem } from '../components/MotionPrimitives'
import { SectionHeader } from '../components/SectionHeader'
import { BUSINESS_INFO, type PublicRoute } from '../data/banquetConfig'
import { usePageSeo } from '../hooks/usePageSeo'

export function AboutPage({ onNavigate }: { onNavigate: (route: PublicRoute) => void }) {
  usePageSeo({
    title: 'About Us',
    description:
      'Learn about ABCX Banquets, our architectural heritage since 2012, and our commitment to warm personal hospitality.',
  })

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-6 py-14 sm:py-20">
      <SectionHeader
        eyebrow="Our Heritage"
        title="Crafting Memorable Gatherings Since 2012"
        subtitle="Born from a passion for timeless architecture and gracious hospitality, ABCX Banquets is a sanctuary for celebrations that bring families together."
      />

      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <ImageReveal className="overflow-hidden border border-ivory-300 shadow-[var(--shadow-luxury)] lg:col-span-6">
          <img
            src={BUSINESS_INFO.aboutImage}
            alt="ABCX Banquets grand foyer"
            className="h-96 w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
          />
        </ImageReveal>
        <Reveal delay={0.12} className="space-y-5 lg:col-span-6">
          <h3 className="font-serif text-3xl font-semibold text-charcoal-900">
            Hospitality Rooted in Personal Connection
          </h3>
          <p className="text-sm leading-relaxed text-charcoal-700 sm:text-base">
            We believe great celebrations are never rushed or automated. From your
            very first phone call and venue walkthrough to the final farewell of
            your guests, a dedicated senior event director guides every detail.
          </p>
          <p className="text-sm leading-relaxed text-charcoal-700 sm:text-base">
            Our estate spans 24,900 square feet in ABCX Nagar, uniting three
            distinct venues—a pillar-less grand ballroom, a sunlit courtyard
            pavilion, and an open-air sky terrace.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a href={BUSINESS_INFO.phoneHref}>
              <Button variant="gold" leftIcon={<Phone className="h-4 w-4" />}>
                Speak With Our Team
              </Button>
            </a>
            <Button variant="outline" onClick={() => onNavigate('/facilities')}>
              Explore Venues
            </Button>
          </div>
        </Reveal>
      </div>

      <StaggerGroup className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {[
          {
            icon: <Building2 className="h-5 w-5" />,
            title: 'Architectural Craft',
            text: 'Warm limestone, hand-blown crystal chandeliers, and acoustic walnut paneling built for visual and sound clarity.',
          },
          {
            icon: <HeartHandshake className="h-5 w-5" />,
            title: 'Family-First Service',
            text: 'Dedicated elder-friendly access, serene bridal suites, and attentive banquet captains for every celebration.',
          },
          {
            icon: <Award className="h-5 w-5" />,
            title: '1,400+ Celebrations',
            text: 'Trusted by generations of families and corporate hosts for consistent culinary and operational excellence.',
          },
        ].map((pillar) => (
          <StaggerItem
            key={pillar.title}
            className="border-t border-charcoal-900/20 pt-5"
          >
            <div className="flex h-9 w-9 items-center justify-center text-champagne-700">
              {pillar.icon}
            </div>
            <h4 className="mt-3 font-serif text-xl font-semibold text-charcoal-900">
              {pillar.title}
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-charcoal-700">
              {pillar.text}
            </p>
          </StaggerItem>
        ))}
      </StaggerGroup>
    </div>
  )
}
