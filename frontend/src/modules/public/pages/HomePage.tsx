'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Check, MapPin, MessageCircle, Phone, Users } from 'lucide-react'
import { Button } from '@/design-system'
import { LightboxModal } from '../components/LightboxModal'
import {
  HeroParallax,
  ImageReveal,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from '../components/MotionPrimitives'
import { SectionHeader } from '../components/SectionHeader'
import {
  BUSINESS_INFO,
  FACILITIES,
  GALLERY_ITEMS,
  SERVICES,
  TESTIMONIALS,
  WHY_CHOOSE_US,
  type PublicRoute,
} from '../data/banquetConfig'
import { usePageSeo } from '../hooks/usePageSeo'

interface HomePageProps {
  onNavigate: (route: PublicRoute) => void
}

const HERO_EASE = [0.22, 1, 0.36, 1] as const

export function HomePage({ onNavigate }: HomePageProps) {
  usePageSeo({
    title: 'Private Banquet Halls & Event Estate',
    description:
      'Pillar-less ballrooms, courtyard lawns, and full-service hospitality for weddings, receptions, and corporate gatherings in ABCX City.',
  })

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const previewGallery = GALLERY_ITEMS.filter((item) => item.type === 'image').slice(0, 5)

  const whatsappUrl = `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
    BUSINESS_INFO.whatsappMessage,
  )}`

  const leadFacility = FACILITIES[0]
  const secondaryFacilities = FACILITIES.slice(1, 3)

  return (
    <div>
      {/* 1. Editorial Hero with Scroll Parallax */}
      <section className="relative overflow-hidden bg-charcoal-950 text-ivory-50">
        <HeroParallax src={BUSINESS_INFO.heroImage} alt={leadFacility.name} />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal-950/90 via-charcoal-950/55 to-charcoal-950/20" />

        <div className="relative mx-auto max-w-6xl px-6 py-24 sm:py-32 lg:py-40">
          <div className="max-w-2xl space-y-6">
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: HERO_EASE }}
              className="font-serif text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl lg:text-6xl"
            >
              An Architectural Setting for Grand Weddings &amp; Gatherings.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.14, ease: HERO_EASE }}
              className="max-w-xl text-base leading-relaxed text-ivory-200/90 sm:text-lg"
            >
              Pillar-less 22-foot ceilings, a sunlit limestone courtyard, and
              dedicated in-house kitchens hosting up to 650 seated guests.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.28, ease: HERO_EASE }}
              className="flex flex-wrap items-center gap-4 pt-3"
            >
              <a href={BUSINESS_INFO.phoneHref}>
                <Button
                  variant="gold"
                  size="lg"
                  className="rounded-sm"
                  leftIcon={<Phone className="h-4 w-4" />}
                >
                  Call {BUSINESS_INFO.phoneDisplay}
                </Button>
              </a>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="group inline-flex items-center gap-2 border-b border-ivory-200/60 pb-1 text-sm font-medium text-ivory-100 transition hover:border-champagne-300 hover:text-champagne-300 cursor-pointer"
              >
                <span>Arrange a Private Walkthrough</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Estate Introduction & Architectural Metrics */}
      <section className="mx-auto max-w-6xl px-6 py-20 sm:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <Reveal className="space-y-6 lg:col-span-6">
            <SectionHeader
              align="left"
              eyebrow="The Estate"
              title="Proportioned for Comfort, Sound Clarity & Flow"
              subtitle="Built specifically for multi-generational celebrations—combining step-free elevator access, quiet bridal preparation suites, and acoustic walnut paneling."
            />

            <div className="grid grid-cols-3 gap-6 border-y border-ivory-300 py-6">
              <div>
                <p className="font-serif text-3xl font-semibold text-charcoal-900">
                  650
                </p>
                <p className="mt-1 text-xs uppercase tracking-wider text-charcoal-700">
                  Seated Capacity
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-charcoal-900">
                  24,900
                </p>
                <p className="mt-1 text-xs uppercase tracking-wider text-charcoal-700">
                  Sq. Ft. Property
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-charcoal-900">
                  220
                </p>
                <p className="mt-1 text-xs uppercase tracking-wider text-charcoal-700">
                  Valet Bays
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/about')}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-charcoal-900 underline decoration-champagne-500 underline-offset-8 transition hover:text-champagne-700 cursor-pointer"
            >
              <span>Read About Our Venue</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </Reveal>

          <div className="lg:col-span-6">
            <ImageReveal delay={0.12} className="overflow-hidden border border-ivory-300">
              <img
                src={BUSINESS_INFO.aboutImage}
                alt="Chandelier foyer inside ABCX Banquets"
                loading="lazy"
                decoding="async"
                className="h-80 w-full object-cover transition-transform duration-700 hover:scale-[1.03] sm:h-[420px]"
              />
            </ImageReveal>
          </div>
        </div>
      </section>

      {/* 3. Featured Venues — Editorial Split + Two-Column */}
      <section className="border-y border-ivory-300 bg-ivory-200/40 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal className="flex flex-wrap items-end justify-between gap-4 border-b border-ivory-300 pb-6">
            <SectionHeader
              align="left"
              eyebrow="Spaces"
              title="Three Distinct Venues on One Estate"
            />
            <button
              type="button"
              onClick={() => onNavigate('/facilities')}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-charcoal-900 hover:text-champagne-700 cursor-pointer"
            >
              <span>Compare All Facilities</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </Reveal>

          {/* Lead Featured Hall */}
          <article className="mt-10 grid grid-cols-1 items-center gap-8 border-b border-ivory-300 pb-10 lg:grid-cols-12">
            <ImageReveal className="overflow-hidden lg:col-span-7">
              <img
                src={leadFacility.image}
                alt={leadFacility.name}
                loading="lazy"
                decoding="async"
                className="h-72 w-full object-cover transition-transform duration-700 hover:scale-[1.03] sm:h-96"
              />
            </ImageReveal>
            <Reveal delay={0.12} className="space-y-4 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne-700">
                01 &middot; {leadFacility.subtitle}
              </p>
              <h3 className="font-serif text-3xl font-semibold text-charcoal-900">
                {leadFacility.name}
              </h3>
              <p className="text-sm leading-relaxed text-charcoal-700">
                {leadFacility.description}
              </p>
              <div className="flex flex-wrap gap-6 pt-2 text-xs font-medium text-charcoal-800">
                <span className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-champagne-700" />
                  {leadFacility.capacity}
                </span>
                <span>{leadFacility.area}</span>
              </div>
            </Reveal>
          </article>

          {/* Secondary Venues */}
          <StaggerGroup className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-2">
            {secondaryFacilities.map((facility, idx) => (
              <StaggerItem key={facility.id}>
                <article className="group space-y-4">
                  <div className="overflow-hidden">
                    <img
                      src={facility.image}
                      alt={facility.name}
                      loading="lazy"
                      decoding="async"
                      className="h-64 w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs uppercase tracking-wider text-champagne-700">
                    <span>
                      0{idx + 2} &middot; {facility.subtitle}
                    </span>
                    <span className="text-charcoal-700">{facility.capacity}</span>
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-charcoal-900">
                    {facility.name}
                  </h3>
                  <p className="text-sm leading-relaxed text-charcoal-700">
                    {facility.description}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 4. Asymmetric Mosaic Gallery Preview */}
      <section className="mx-auto max-w-6xl px-6 py-20 sm:py-24">
        <Reveal className="flex flex-wrap items-end justify-between gap-4 border-b border-ivory-300 pb-6">
          <SectionHeader
            align="left"
            eyebrow="Portfolio"
            title="Recent Weddings & Receptions"
          />
          <button
            type="button"
            onClick={() => onNavigate('/gallery')}
            className="group inline-flex items-center gap-2 text-sm font-semibold text-charcoal-900 hover:text-champagne-700 cursor-pointer"
          >
            <span>Open Full Gallery</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12">
          {previewGallery[0] && (
            <ImageReveal className="lg:col-span-6">
              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                className="group relative block w-full overflow-hidden text-left cursor-pointer"
              >
                <img
                  src={previewGallery[0].thumbnail}
                  alt={previewGallery[0].title}
                  loading="lazy"
                  decoding="async"
                  className="h-80 w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] lg:h-[440px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/75 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-ivory-50">
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-champagne-300">
                    {previewGallery[0].category}
                  </span>
                  <p className="font-serif text-xl font-medium">
                    {previewGallery[0].title}
                  </p>
                </div>
              </button>
            </ImageReveal>
          )}

          <StaggerGroup
            staggerDelay={0.09}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6"
          >
            {previewGallery.slice(1, 5).map((item, idx) => (
              <StaggerItem key={item.id}>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx + 1)}
                  className="group relative block w-full overflow-hidden text-left cursor-pointer"
                >
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="h-52 w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/75 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-ivory-50">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-champagne-300">
                      {item.category}
                    </span>
                    <p className="font-serif text-base font-medium">
                      {item.title}
                    </p>
                  </div>
                </button>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 5. In-House Services — Editorial Two-Column Index */}
      <section className="bg-charcoal-900 py-20 text-ivory-100 sm:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal className="flex flex-wrap items-end justify-between gap-4 border-b border-charcoal-700 pb-6">
            <SectionHeader
              dark
              align="left"
              eyebrow="Hospitality & Production"
              title="In-House Services"
            />
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="group inline-flex items-center gap-2 text-sm font-medium text-champagne-300 hover:text-champagne-200 cursor-pointer"
            >
              <span>All Services &amp; Packages</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </Reveal>

          <StaggerGroup className="mt-10 grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
            {SERVICES.map((service, idx) => (
              <StaggerItem
                key={service.id}
                className="border-t border-charcoal-700 pt-6"
              >
                <p className="text-xs font-semibold uppercase tracking-widest text-champagne-400">
                  0{idx + 1}
                </p>
                <h3 className="mt-2 font-serif text-2xl font-semibold text-ivory-50">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ivory-200/80">
                  {service.summary}
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-ivory-200/85">
                  {service.details.map((detail) => (
                    <li key={detail} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-champagne-400" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 6. Why Choose Us — Numbered Architectural Index */}
      <section className="mx-auto max-w-6xl px-6 py-20 sm:py-24">
        <Reveal>
          <SectionHeader
            align="left"
            eyebrow="Standards"
            title="Why Hosts Return to Us"
          />
        </Reveal>

        <StaggerGroup className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE_US.map((item, idx) => (
            <StaggerItem
              key={item.title}
              className="border-t border-charcoal-900/20 pt-5"
            >
              <span className="font-serif text-2xl font-semibold text-champagne-700">
                0{idx + 1}
              </span>
              <h3 className="mt-3 font-serif text-xl font-semibold text-charcoal-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-700">
                {item.description}
              </p>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      {/* 7. Guest Reflections — Editorial Hairline Quotes */}
      <section className="border-y border-ivory-300 bg-ivory-200/40 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <SectionHeader
              align="left"
              eyebrow="Host Reflections"
              title="From Families & Event Organizers"
            />
          </Reveal>

          <StaggerGroup className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <StaggerItem key={item.id}>
                <blockquote className="flex h-full flex-col justify-between border-t border-ivory-300 pt-6">
                  <p className="font-serif text-lg leading-relaxed text-charcoal-900">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <footer className="mt-5">
                    <p className="text-sm font-semibold text-charcoal-900">
                      {item.author}
                    </p>
                    <p className="text-xs text-champagne-700">{item.event}</p>
                  </footer>
                </blockquote>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 8. Direct Contact Band */}
      <section className="bg-charcoal-950 px-6 py-16 text-ivory-100">
        <Reveal className="mx-auto flex max-w-6xl flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
              Direct Venue Desk
            </p>
            <h2 className="font-serif text-3xl font-semibold sm:text-4xl">
              Check Dates &amp; Schedule a Walkthrough
            </h2>
            <p className="flex items-center gap-2 text-sm text-ivory-200/80">
              <MapPin className="h-4 w-4 text-champagne-400" />
              {BUSINESS_INFO.addressLine1}, {BUSINESS_INFO.addressLine2}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a href={BUSINESS_INFO.phoneHref}>
              <Button
                variant="gold"
                size="lg"
                className="rounded-sm"
                leftIcon={<Phone className="h-4 w-4" />}
              >
                Call {BUSINESS_INFO.phoneDisplay}
              </Button>
            </a>
            <a href={whatsappUrl} target="_blank" rel="noreferrer">
              <Button
                variant="outline"
                size="lg"
                className="rounded-sm border-charcoal-700 bg-charcoal-900 text-ivory-100 hover:bg-charcoal-800"
                leftIcon={<MessageCircle className="h-4 w-4 text-emerald-400" />}
              >
                WhatsApp
              </Button>
            </a>
          </div>
        </Reveal>
      </section>

      <LightboxModal
        items={previewGallery}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  )
}
