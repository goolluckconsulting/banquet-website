import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { LogIn, Mail, MapPin, Menu, MessageCircle, Phone, X } from 'lucide-react'
import { Button, cn } from '@/design-system'
import {
  BUSINESS_INFO,
  PUBLIC_NAV_LINKS,
  type PublicRoute,
} from '../data/banquetConfig'

interface PublicLayoutProps {
  currentRoute: PublicRoute
  onNavigate: (route: PublicRoute) => void
  onOpenPortal?: () => void
  children: ReactNode
}

export function PublicLayout({
  currentRoute,
  onNavigate,
  onOpenPortal,
  children,
}: PublicLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const whatsappUrl = `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
    BUSINESS_INFO.whatsappMessage,
  )}`

  const handleNav = (path: PublicRoute) => {
    onNavigate(path)
    setMobileMenuOpen(false)
    window.scrollTo(0, 0)
  }

  return (
    <div className="flex min-h-screen flex-col bg-ivory-100 text-charcoal-900">
      {/* Skip to content for accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-charcoal-900 focus:px-4 focus:py-2 focus:text-sm focus:text-ivory-100"
      >
        Skip to main content
      </a>

      {/* Top Contact Bar (desktop) */}
      <div className="hidden border-b border-ivory-300 bg-charcoal-900 px-6 py-2 text-xs text-ivory-200 md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-champagne-400" />
              {BUSINESS_INFO.addressLine1}, {BUSINESS_INFO.addressLine2}
            </span>
          </div>
          <div className="flex items-center gap-5">
            <a
              href={BUSINESS_INFO.phoneHref}
              className="flex items-center gap-1.5 text-champagne-300 transition-colors hover:text-champagne-200"
            >
              <Phone className="h-3.5 w-3.5" />
              {BUSINESS_INFO.phoneDisplay}
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 text-ivory-200 transition-colors hover:text-champagne-300"
            >
              <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
              WhatsApp Concierge
            </a>
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation */}
      <header className="sticky top-0 z-40 border-b border-ivory-300 bg-ivory-50/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="text-left focus:outline-none cursor-pointer"
          >
            <span className="block font-serif text-2xl font-semibold tracking-wider text-charcoal-900">
              ABCX
            </span>
            <span className="block text-[10px] uppercase tracking-[0.26em] text-champagne-700">
              Banquets &amp; Estates
            </span>
          </button>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {PUBLIC_NAV_LINKS.map((link) => {
              const active = link.path === currentRoute
              return (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => handleNav(link.path)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'border-b-2 px-3 py-2 text-sm font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-champagne-600 text-charcoal-900 font-semibold'
                      : 'border-transparent text-charcoal-700 hover:text-charcoal-900',
                  )}
                >
                  {link.label}
                </button>
              )
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            {onOpenPortal && (
              <Button
                variant="outline"
                size="sm"
                onClick={onOpenPortal}
                leftIcon={<LogIn className="h-3.5 w-3.5" />}
                className="border-ivory-300 bg-ivory-50 text-charcoal-900 hover:bg-ivory-200"
              >
                Login
              </Button>
            )}

            <a href={BUSINESS_INFO.phoneHref} className="hidden sm:inline-flex">
              <Button
                variant="gold"
                size="sm"
                leftIcon={<Phone className="h-3.5 w-3.5" />}
              >
                Call Now
              </Button>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-charcoal-800 hover:bg-ivory-200 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-charcoal-950/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative ml-auto flex h-full w-72 flex-col bg-ivory-50 p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-ivory-300 pb-4">
                <span className="font-serif text-xl font-semibold text-charcoal-900">
                  ABCX Menu
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-charcoal-700 hover:bg-ivory-200 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav aria-label="Mobile navigation" className="mt-5 flex-1 space-y-1">
                {PUBLIC_NAV_LINKS.map((link) => {
                  const active = link.path === currentRoute
                  return (
                    <button
                      key={link.path}
                      type="button"
                      onClick={() => handleNav(link.path)}
                      className={cn(
                        'block w-full rounded-xl px-4 py-3 text-left text-sm font-medium transition-colors cursor-pointer',
                        active
                          ? 'bg-charcoal-900 text-ivory-100'
                          : 'text-charcoal-800 hover:bg-ivory-200',
                      )}
                    >
                      {link.label}
                    </button>
                  )
                })}
              </nav>

              <div className="space-y-2.5 border-t border-ivory-300 pt-4">
                <a href={BUSINESS_INFO.phoneHref} className="block">
                  <Button
                    variant="gold"
                    fullWidth
                    leftIcon={<Phone className="h-4 w-4" />}
                  >
                    Call {BUSINESS_INFO.phoneDisplay}
                  </Button>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="block"
                >
                  <Button
                    variant="outline"
                    fullWidth
                    leftIcon={<MessageCircle className="h-4 w-4 text-emerald-600" />}
                  >
                    WhatsApp Us
                  </Button>
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Page Body */}
      <main id="main-content" className="flex-1 pb-20 sm:pb-0">
        {children}
      </main>

      {/* Luxury Charcoal Footer */}
      <footer className="border-t border-charcoal-800 bg-charcoal-950 text-ivory-200">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 py-14 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <div className="font-serif text-2xl font-semibold tracking-wider text-ivory-50">
              ABCX BANQUETS
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-ivory-300/80">
              Architectural ballrooms, sunlit courtyard lawns, and bespoke
              hospitality for weddings, receptions, and milestone galas since{' '}
              {BUSINESS_INFO.establishedYear}.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a href={BUSINESS_INFO.phoneHref}>
                <Button
                  variant="gold"
                  size="sm"
                  leftIcon={<Phone className="h-3.5 w-3.5" />}
                >
                  Call Directly
                </Button>
              </a>
              <a href={whatsappUrl} target="_blank" rel="noreferrer">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-charcoal-700 bg-charcoal-900 text-ivory-100 hover:bg-charcoal-800"
                  leftIcon={<MessageCircle className="h-3.5 w-3.5 text-emerald-400" />}
                >
                  WhatsApp
                </Button>
              </a>
            </div>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-champagne-400">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PUBLIC_NAV_LINKS.map((link) => (
                <li key={link.path}>
                  <button
                    type="button"
                    onClick={() => handleNav(link.path)}
                    className="text-ivory-300/85 transition-colors hover:text-champagne-300 cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 text-sm md:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-champagne-400">
              Visit &amp; Enquiries
            </h2>
            <p className="flex items-start gap-2.5 text-ivory-300/85">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-champagne-400" />
              <span>
                {BUSINESS_INFO.addressLine1}
                <br />
                {BUSINESS_INFO.addressLine2}
              </span>
            </p>
            <p className="flex items-center gap-2.5 text-ivory-300/85">
              <Phone className="h-4 w-4 shrink-0 text-champagne-400" />
              <a href={BUSINESS_INFO.phoneHref} className="hover:text-champagne-300">
                {BUSINESS_INFO.phoneDisplay}
              </a>
            </p>
            <p className="flex items-center gap-2.5 text-ivory-300/85">
              <Mail className="h-4 w-4 shrink-0 text-champagne-400" />
              <a
                href={`mailto:${BUSINESS_INFO.email}`}
                className="hover:text-champagne-300"
              >
                {BUSINESS_INFO.email}
              </a>
            </p>
            <p className="pt-1 text-xs text-ivory-300/60">
              {BUSINESS_INFO.visitingHours}
            </p>
          </div>
        </div>

        <div className="border-t border-charcoal-800 px-6 py-4 text-xs text-ivory-300/60">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <span>
              &copy; {new Date().getFullYear()} {BUSINESS_INFO.brandName}. All
              rights reserved.
            </span>
            <div className="flex items-center gap-4">
              {onOpenPortal && (
                <button
                  type="button"
                  onClick={onOpenPortal}
                  className="text-ivory-300/60 underline-offset-4 hover:text-champagne-300 hover:underline cursor-pointer"
                >
                  Staff &amp; Admin Login
                </button>
              )}
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-ivory-300 bg-ivory-50/95 p-3 backdrop-blur sm:hidden">
        <a href={BUSINESS_INFO.phoneHref} className="flex-1">
          <Button
            variant="gold"
            fullWidth
            size="sm"
            leftIcon={<Phone className="h-4 w-4" />}
          >
            Call Now
          </Button>
        </a>
        <a href={whatsappUrl} target="_blank" rel="noreferrer" className="flex-1">
          <Button
            variant="primary"
            fullWidth
            size="sm"
            leftIcon={<MessageCircle className="h-4 w-4 text-emerald-400" />}
          >
            WhatsApp
          </Button>
        </a>
      </div>
    </div>
  )
}
