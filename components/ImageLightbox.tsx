'use client'

import { useEffect } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'

interface ImageLightboxProps {
  images: string[]
  currentIndex: number
  onClose: () => void
  onNext: () => void
  onPrev: () => void
  productName?: string
}

export default function ImageLightbox({
  images,
  currentIndex,
  onClose,
  onNext,
  onPrev,
  productName
}: ImageLightboxProps) {
  const hasMultipleImages = images.length > 1

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowLeft' && hasMultipleImages) {
        onPrev()
      } else if (e.key === 'ArrowRight' && hasMultipleImages) {
        onNext()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    // Prevent body scroll when lightbox is open
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'unset'
    }
  }, [onClose, onNext, onPrev, hasMultipleImages])

  // Handle click on backdrop to close
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={productName ? `${productName} images` : 'Product images'}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-ink-950/97 p-4 sm:p-6"
      onClick={handleBackdropClick}
    >
      {productName && (
        <p className="absolute left-4 top-4 z-[110] max-w-[60%] truncate font-mono text-[11px] uppercase tracking-label text-steel-500 sm:left-6 sm:top-6">
          {productName}
        </p>
      )}

      <button
        onClick={onClose}
        className="absolute right-4 top-4 z-[110] rounded-md border border-white/15 bg-white/5 p-2.5 text-fog transition-colors hover:border-beacon-500 hover:text-beacon-500 sm:right-6 sm:top-6"
        aria-label="Close"
      >
        <X size={22} strokeWidth={2.5} />
      </button>

      {hasMultipleImages && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onPrev()
            }}
            className="absolute left-2 top-1/2 z-[110] -translate-y-1/2 rounded-md border border-white/15 bg-white/5 p-3 text-fog transition-colors hover:border-beacon-500 hover:text-beacon-500 sm:left-6"
            aria-label="Previous image"
          >
            <ChevronLeft size={28} strokeWidth={2.5} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onNext()
            }}
            className="absolute right-2 top-1/2 z-[110] -translate-y-1/2 rounded-md border border-white/15 bg-white/5 p-3 text-fog transition-colors hover:border-beacon-500 hover:text-beacon-500 sm:right-6"
            aria-label="Next image"
          >
            <ChevronRight size={28} strokeWidth={2.5} />
          </button>
        </>
      )}

      {/* Main Image */}
      <div className="relative flex h-full max-h-full w-full max-w-7xl items-center justify-center">
        <img
          src={images[currentIndex]}
          alt={`${productName || 'Product'} — image ${currentIndex + 1} of ${images.length}`}
          className="max-h-full max-w-full rounded-sm object-contain shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        />
      </div>

      {hasMultipleImages && (
        <div className="absolute bottom-6 left-1/2 z-[110] flex -translate-x-1/2 flex-col items-center gap-3">
          <div className="flex gap-1.5">
            {images.map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation()
                  const diff = idx - currentIndex
                  if (diff > 0) {
                    for (let i = 0; i < diff; i++) onNext()
                  } else if (diff < 0) {
                    for (let i = 0; i < Math.abs(diff); i++) onPrev()
                  }
                }}
                className={`h-1.5 transition-all duration-200 ${
                  idx === currentIndex ? 'w-9 bg-beacon-500' : 'w-4 bg-white/35 hover:bg-white/70'
                }`}
                aria-label={`View image ${idx + 1}`}
                aria-current={idx === currentIndex}
              />
            ))}
          </div>

          <p className="font-mono text-[11px] uppercase tracking-label text-steel-500">
            {currentIndex + 1} / {images.length}
          </p>
        </div>
      )}
    </div>
  )
}
