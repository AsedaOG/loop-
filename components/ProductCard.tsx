'use client'

import { Product } from '@/lib/airtable'
import { useCart } from '@/context/CartContext'
import { ShoppingCart, Check, ChevronLeft, ChevronRight, Package } from 'lucide-react'
import { useState } from 'react'
import { useDynamicImages } from '@/hooks/useDynamicImages'
import ImageLightbox from './ImageLightbox'

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart, cart } = useCart()
  const [showAdded, setShowAdded] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [showLightbox, setShowLightbox] = useState(false)
  const [selectedColour, setSelectedColour] = useState(product.colours?.[0])

  // Fetch fresh images from Airtable dynamically
  const { images: dynamicImages, isLoading: imagesLoading } = useDynamicImages(product.id)

  const isInCart = cart.some((item) => item.id === product.id && item.selectedColour === selectedColour)
  // Use dynamic images if available, fallback to cached images
  const images = dynamicImages.length > 0 ? dynamicImages : (product.images || (product.image ? [product.image] : []))
  const hasMultipleImages = images.length > 1

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentImageIndex((prev) => (prev + 1) % images.length)
  }

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  const handleAddToCart = () => {
    addToCart(product, selectedColour)
    setShowAdded(true)
    setTimeout(() => setShowAdded(false), 2000)
  }

  const handleImageClick = () => {
    if (images.length > 0) {
      setShowLightbox(true)
    }
  }

  const handleLightboxNext = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length)
  }

  const handleLightboxPrev = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  return (
    <>
      <article className="group flex flex-col overflow-hidden rounded-md border border-ink-900/10 bg-white shadow-sm transition-shadow duration-200 hover:shadow-lg">
        {/* Image Container */}
        <div className="relative aspect-square overflow-hidden bg-fog-light">
          {imagesLoading ? (
            <div className="flex h-full w-full items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-steel-200 border-t-beacon-500" />
            </div>
          ) : images.length > 0 ? (
            <>
              <button
                type="button"
                onClick={handleImageClick}
                className="block h-full w-full cursor-zoom-in"
                aria-label={`View larger images of ${product.name}`}
              >
                <img
                  src={images[currentImageIndex]}
                  alt={`${product.name} — image ${currentImageIndex + 1} of ${images.length}`}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </button>

              {/* Category stamp */}
              {product.category && (
                <span className="stamp stamp-ink pointer-events-none absolute left-3 top-3 z-10">
                  {product.category}
                </span>
              )}

              {/* Consignment ID stamp */}
              {product.productId && (
                <span className="stamp pointer-events-none absolute right-3 top-3 z-10">
                  {product.productId}
                </span>
              )}

              {hasMultipleImages && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-md bg-ink-900/85 p-2 text-fog opacity-0 backdrop-blur-sm transition-all duration-200 hover:bg-ink-900 focus-visible:opacity-100 group-hover:opacity-100"
                    aria-label="Previous image"
                  >
                    <ChevronLeft size={18} strokeWidth={2.5} />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-md bg-ink-900/85 p-2 text-fog opacity-0 backdrop-blur-sm transition-all duration-200 hover:bg-ink-900 focus-visible:opacity-100 group-hover:opacity-100"
                    aria-label="Next image"
                  >
                    <ChevronRight size={18} strokeWidth={2.5} />
                  </button>

                  {/* Registration bars, not dots */}
                  <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1 rounded-sm bg-ink-900/80 p-1.5 backdrop-blur-sm">
                    {images.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={(e) => {
                          e.stopPropagation()
                          setCurrentImageIndex(idx)
                        }}
                        className={`h-1 transition-all duration-200 ${
                          idx === currentImageIndex
                            ? 'w-6 bg-beacon-500'
                            : 'w-3 bg-white/40 hover:bg-white/70'
                        }`}
                        aria-label={`View image ${idx + 1}`}
                        aria-current={idx === currentImageIndex}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Package size={48} className="text-steel-300" strokeWidth={1.5} aria-hidden="true" />
            </div>
          )}

          {!product.inStock && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-ink-900/70 backdrop-blur-sm">
              <span className="rounded-sm border-2 border-beacon-500 px-4 py-2 font-mono text-xs font-bold uppercase tracking-label text-beacon-500">
                Out of Stock
              </span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-1 flex-col p-5">
          <h3 className="line-clamp-2 text-xl leading-[1.05]">{product.name}</h3>

          {/* Airtable descriptions are often blank — don't reserve empty space. */}
          {product.description && (
            <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-steel-600">
              {product.description}
            </p>
          )}

          {product.colours && product.colours.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {product.colours.map((colour) => (
                <button
                  key={colour}
                  type="button"
                  onClick={() => setSelectedColour(colour)}
                  aria-pressed={selectedColour === colour}
                  className={`stamp transition-colors hover:border-beacon-500/60 ${
                    selectedColour === colour ? 'stamp-beacon' : ''
                  }`}
                >
                  {colour}
                </button>
              ))}
            </div>
          )}

          <div className="mt-auto flex items-end justify-between gap-3 border-t border-ink-900/10 pt-4">
            <p className="flex flex-col">
              <span className="label-mono">Unit Price</span>
              <span className="mt-1 font-mono text-xl font-bold tracking-tight text-ink-900">
                GH₵ {product.price.toFixed(2)}
              </span>
            </p>

            <button
              onClick={handleAddToCart}
              disabled={!product.inStock}
              className={`btn shrink-0 px-4 py-2.5 ${
                showAdded
                  ? 'bg-beacon-500 text-ink-900'
                  : 'bg-ink-900 text-fog hover:bg-ink-700 disabled:bg-steel-200 disabled:text-steel-600'
              }`}
            >
              {showAdded ? (
                <>
                  <Check size={15} strokeWidth={3} aria-hidden="true" />
                  Added
                </>
              ) : (
                <>
                  <ShoppingCart size={15} strokeWidth={2.5} aria-hidden="true" />
                  {isInCart ? 'Add More' : 'Add'}
                </>
              )}
            </button>
          </div>
        </div>
      </article>

      {showLightbox && (
        <ImageLightbox
          images={images}
          currentIndex={currentImageIndex}
          onClose={() => setShowLightbox(false)}
          onNext={handleLightboxNext}
          onPrev={handleLightboxPrev}
          productName={product.name}
        />
      )}
    </>
  )
}
