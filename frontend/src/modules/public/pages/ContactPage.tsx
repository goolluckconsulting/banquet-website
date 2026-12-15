import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { Button } from '@/design-system'
import { EnquiryForm } from '../components/EnquiryForm'
import { Reveal } from '../components/MotionPrimitives'
import { SectionHeader } from '../components/SectionHeader'
import { BUSINESS_INFO } from '../data/banquetConfig'
import { usePageSeo } from '../hooks/usePageSeo'

export function ContactPage() {
  usePageSeo({
    title: 'Contact Us',
    description:
      'Call our venue desk directly, message us on WhatsApp, or send an enquiry to schedule a private venue tour in ABCX City.',
  })

  const whatsappUrl = `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
    BUSINESS_INFO.whatsappMessage,
  )}`

  const fullAddress = `${BUSINESS_INFO.addressLine1}, ${BUSINESS_INFO.addressLine2}`
  const mapsQueryUrl = `https://maps.google.com/?q=${encodeURIComponent(fullAddress)}`
  const mapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(fullAddress)}&t=&z=14&ie=UTF8&iwloc=&output=embed`

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-6 py-14 sm:py-20">
      <Reveal>
        <SectionHeader
          eyebrow="Direct Venue Desk"
          title="Speak With Us or Visit the Estate"
          subtitle="All venue tours, date checks, and custom quotes are handled directly over phone calls with our venue managers."
        />
      </Reveal>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <Reveal delay={0.05} className="space-y-6 lg:col-span-5">
          <div className="border border-ivory-300 bg-charcoal-900 p-6 text-ivory-100 shadow-[var(--shadow-luxury)]">
            <h3 className="font-serif text-2xl font-semibold text-champagne-200">
              Immediate Assistance
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ivory-200/80">
              Call our senior venue desk directly or start a WhatsApp
              conversation for quick availability checks.
            </p>

            <div className="mt-5 space-y-3">
              <a href={BUSINESS_INFO.phoneHref} className="block">
                <Button
                  variant="gold"
                  size="lg"
                  className="rounded-sm"
                  fullWidth
                  leftIcon={<Phone className="h-4 w-4" />}
                >
                  Call Now · {BUSINESS_INFO.phoneDisplay}
                </Button>
              </a>
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="block">
                <Button
                  variant="outline"
                  size="lg"
                  fullWidth
                  className="rounded-sm border-charcoal-700 bg-charcoal-800 text-ivory-100 hover:bg-charcoal-700"
                  leftIcon={<MessageCircle className="h-4 w-4 text-emerald-400" />}
                >
                  Message on WhatsApp
                </Button>
              </a>
            </div>
          </div>

          <div className="space-y-4 border border-ivory-300 bg-ivory-50 p-6">
            <h3 className="font-serif text-xl font-semibold text-charcoal-900">
              Venue Address &amp; Hours
            </h3>
            <div className="space-y-3 text-sm text-charcoal-800">
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-champagne-700" />
                <span>
                  {BUSINESS_INFO.addressLine1}
                  <br />
                  {BUSINESS_INFO.addressLine2}
                </span>
              </p>
              <p className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-champagne-700" />
                <span>{BUSINESS_INFO.visitingHours}</span>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-champagne-700" />
                <a
                  href={`mailto:${BUSINESS_INFO.email}`}
                  className="hover:text-champagne-700 hover:underline"
                >
                  {BUSINESS_INFO.email}
                </a>
              </p>
            </div>
          </div>

          {/* Embedded Google Map */}
          <div className="overflow-hidden border border-ivory-300 bg-ivory-50">
            <iframe
              title="Venue Location Map"
              src={mapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-56 w-full border-0"
            />
            <div className="flex items-center justify-between border-t border-ivory-300 px-4 py-2.5 text-xs">
              <span className="text-charcoal-700">{BUSINESS_INFO.addressLine1}</span>
              <a
                href={mapsQueryUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-champagne-700 hover:underline"
              >
                <span>Open Maps</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.12} className="lg:col-span-7">
          <EnquiryForm />
        </Reveal>
      </div>
    </div>
  )
}
