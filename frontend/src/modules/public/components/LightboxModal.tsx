import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { GalleryMediaItem } from '../data/banquetConfig'

interface LightboxModalProps {
  items: GalleryMediaItem[]
  activeIndex: number | null
  onClose: () => void
  onChangeIndex: (index: number) => void
}

export function LightboxModal({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  const isOpen = activeIndex !== null && items[activeIndex] !== undefined
  const current = isOpen ? items[activeIndex] : null

  useEffect(() => {
    if (!isOpen || activeIndex === null) return

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % items.length)
      }
      if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + items.length) % items.length)
      }
    }

    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [activeIndex, isOpen, items.length, onChangeIndex, onClose])

  return (
    <AnimatePresence>
      {isOpen && current && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.title}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-charcoal-950/90 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="relative z-10 flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-charcoal-700 bg-charcoal-900 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-charcoal-800 px-5 py-3.5 text-ivory-100">
              <div>
                <p className="font-serif text-lg font-medium">{current.title}</p>
                <p className="text-xs uppercase tracking-wider text-champagne-300">
                  {current.category} &middot; {activeIndex + 1} / {items.length}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close lightbox"
                className="rounded-lg p-1.5 text-ivory-300 hover:bg-charcoal-800 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex max-h-[72vh] items-center justify-center bg-charcoal-950">
              {current.type === 'video' ? (
                <video
                  key={current.id}
                  src={current.src}
                  controls
                  autoPlay
                  className="max-h-[70vh] w-full object-contain"
                />
              ) : (
                <img
                  src={current.src}
                  alt={current.title}
                  className="max-h-[70vh] w-full object-contain"
                />
              )}

              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeIndex((activeIndex - 1 + items.length) % items.length)
                    }
                    aria-label="Previous media"
                    className="absolute left-3 rounded-full bg-charcoal-900/80 p-2.5 text-ivory-100 transition hover:bg-charcoal-800 cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                    aria-label="Next media"
                    className="absolute right-3 rounded-full bg-charcoal-900/80 p-2.5 text-ivory-100 transition hover:bg-charcoal-800 cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="border-t border-charcoal-800 px-5 py-3 text-sm text-ivory-200">
              {current.caption}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
