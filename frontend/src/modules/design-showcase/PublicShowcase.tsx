import { useState } from 'react'
import { ArrowRight, MapPin, Sparkles, Users } from 'lucide-react'
import { Button, DatePicker, Input, Select, useToast } from '@/design-system'

const HALL_GALLERY = [
  {
    name: 'The Grand Aurelia Ballroom',
    capacity: 'Up to 650 Guests',
    area: '12,400 sq. ft.',
    image:
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1400&q=80',
  },
  {
    name: 'Ivory Courtyard Pavilion',
    capacity: 'Up to 320 Guests',
    area: '6,800 sq. ft.',
    image:
      'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80',
  },
]

export function PublicShowcase() {
  const { toast } = useToast()
  const [eventDate, setEventDate] = useState<Date | null>(null)
  const [hallType, setHallType] = useState('')

  return (
    <div className="min-h-screen bg-ivory-100 text-charcoal-900">
      {/* Luxury Public Navbar */}
      <header className="border-b border-ivory-300 bg-ivory-50/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="font-serif text-2xl font-semibold tracking-wide text-charcoal-900">
              AURELIA
            </span>
            <span className="hidden text-xs uppercase tracking-[0.22em] text-champagne-700 sm:inline">
              Banquets &amp; Estates
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" className="text-charcoal-800 hover:bg-ivory-200">
              Venues
            </Button>
            <Button variant="gold" size="sm">
              Private Tour
            </Button>
          </div>
        </div>
      </header>

      {/* Hero with Large Banquet Photography */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 py-12 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300 bg-champagne-100/70 px-3.5 py-1 text-xs font-medium uppercase tracking-widest text-champagne-700">
            <Sparkles className="h-3.5 w-3.5" />
            Timeless Hospitality
          </span>
          <h1 className="font-serif text-4xl leading-tight font-semibold text-charcoal-900 sm:text-5xl">
            Where Grand Celebrations Become Living Memories.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-charcoal-700">
            Architectural ivory ballrooms, bespoke culinary curation, and
            champagne-lit terraces designed for weddings, galas, and milestone
            gatherings.
          </p>

          {/* Luxury Inquiry Card */}
          <div className="rounded-2xl border border-ivory-300 bg-ivory-50 p-5 shadow-[var(--shadow-luxury)]">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DatePicker
                label="Preferred Date"
                surface="luxury"
                value={eventDate}
                onChange={setEventDate}
              />
              <Select
                label="Preferred Venue"
                surface="luxury"
                value={hallType}
                onChange={(e) => setHallType(e.target.value)}
                placeholder="Choose a hall"
                options={[
                  { label: 'Grand Aurelia Ballroom', value: 'grand' },
                  { label: 'Ivory Courtyard Pavilion', value: 'pavilion' },
                  { label: 'Champagne Terrace', value: 'terrace' },
                ]}
              />
            </div>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
              <Input
                label="Guest Count"
                surface="luxury"
                type="number"
                placeholder="e.g. 250"
                leftIcon={<Users className="h-4 w-4" />}
              />
              <Button
                variant="gold"
                size="md"
                rightIcon={<ArrowRight className="h-4 w-4" />}
                className="shrink-0"
                onClick={() =>
                  toast({
                    title: 'Design Preview',
                    description:
                      'Public inquiry form uses luxury surface tokens.',
                    variant: 'info',
                  })
                }
              >
                Explore Availability
              </Button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-ivory-300 shadow-[var(--shadow-luxury)]">
            <img
              src={HALL_GALLERY[0].image}
              alt={HALL_GALLERY[0].name}
              className="h-[430px] w-full object-cover"
            />
            <div className="flex items-center justify-between bg-charcoal-900 px-6 py-4 text-ivory-100">
              <div>
                <p className="font-serif text-xl font-medium">
                  {HALL_GALLERY[0].name}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-champagne-300">
                  <MapPin className="h-3.5 w-3.5" />
                  {HALL_GALLERY[0].capacity} &middot; {HALL_GALLERY[0].area}
                </p>
              </div>
              <span className="rounded-full border border-champagne-400/50 px-3 py-1 text-xs text-champagne-200">
                Signature Hall
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
