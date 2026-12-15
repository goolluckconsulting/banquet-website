import { useMemo, useState } from 'react'
import { Play } from 'lucide-react'
import { cn } from '@/design-system'
import { LightboxModal } from '../components/LightboxModal'
import { Reveal, StaggerGroup, StaggerItem } from '../components/MotionPrimitives'
import { SectionHeader } from '../components/SectionHeader'
import { GALLERY_ITEMS, type GalleryCategory } from '../data/banquetConfig'
import { usePageSeo } from '../hooks/usePageSeo'

const CATEGORIES: Array<{ id: GalleryCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'wedding', label: 'Wedding' },
  { id: 'reception', label: 'Reception' },
  { id: 'decoration', label: 'Decoration' },
  { id: 'interior', label: 'Banquet Interior' },
  { id: 'video', label: 'Event Videos' },
]

export function GalleryPage() {
  usePageSeo({
    title: 'Gallery',
    description:
      'Browse wedding photographs, reception celebrations, floral decorations, banquet interiors, and event videos.',
  })

  const [category, setCategory] = useState<GalleryCategory>('all')
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const filteredItems = useMemo(() => {
    if (category === 'all') return GALLERY_ITEMS
    return GALLERY_ITEMS.filter((item) => item.category === category)
  }, [category])

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-6 py-14 sm:py-20">
      <SectionHeader
        eyebrow="Portfolio"
        title="Weddings, Receptions & Interiors"
        subtitle="Select any photograph or event film to open the full-screen viewer."
      />

      <div
        role="tablist"
        aria-label="Gallery categories"
        className="flex flex-wrap justify-center gap-2 border-b border-ivory-300 pb-4"
      >
        {CATEGORIES.map((cat) => {
          const active = cat.id === category
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setCategory(cat.id)
                setLightboxIndex(null)
              }}
              className={cn(
                'px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer',
                active
                  ? 'bg-charcoal-900 text-ivory-100'
                  : 'border border-ivory-300 bg-ivory-50 text-charcoal-700 hover:bg-ivory-200',
              )}
            >
              {cat.label}
            </button>
          )
        })}
      </div>

      <StaggerGroup
        key={category}
        staggerDelay={0.07}
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {filteredItems.map((item, idx) => (
          <StaggerItem key={item.id}>
            <button
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group relative block w-full overflow-hidden border border-ivory-300 bg-charcoal-900 text-left focus:outline-none focus:ring-2 focus:ring-champagne-500 cursor-pointer"
            >
              <img
                src={item.thumbnail}
                alt={item.title}
                loading="lazy"
                decoding="async"
                className="h-72 w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/85 via-charcoal-950/15 to-transparent" />

              {item.type === 'video' && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-champagne-500/95 text-charcoal-950 shadow-xl transition-transform group-hover:scale-110">
                    <Play className="ml-0.5 h-6 w-6 fill-current" />
                  </span>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 p-5 text-ivory-50">
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-widest text-champagne-300">
                  <span>{item.category}</span>
                  {item.duration && <span>{item.duration}</span>}
                </div>
                <p className="mt-1 font-serif text-xl font-medium">{item.title}</p>
              </div>
            </button>
          </StaggerItem>
        ))}
      </StaggerGroup>

      <Reveal>
        <LightboxModal
          items={filteredItems}
          activeIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={setLightboxIndex}
        />
      </Reveal>
    </div>
  )
}
