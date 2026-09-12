'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Product } from '@/lib/airtable'
import { useCart } from '@/context/CartContext'
import { useDynamicImages } from '@/hooks/useDynamicImages'
import ImageLightbox from './ImageLightbox'
import Barcode from './Barcode'
import { Minus, Plus, ShoppingCart, Check, Truck, ArrowLeft, Package } from 'lucide-react'

const NO_COLOUR_KEY = '_default'

export default function ProductDetail({ product }: { product: Product }) {
  const { addToCart } = useCart()
  const { images: dynamicImages, isLoading: imagesLoading } = useDynamicImages(product.id)
  const images = dynamicImages.length > 0 ? dynamicImages : (product.images || (product.image ? [product.image] : []))
  const hasMultipleImages = images.length > 1

  const colours = product.colours && product.colours.length > 0 ? product.colours : undefined
  const quantityKeys = colours || [NO_COLOUR_KEY]

  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [showLightbox, setShowLightbox] = useState(false)
  const [showAdded, setShowAdded] = useState(false)
  const [quantities, setQuantities] = useState<Record<string, number>>(
    Object.fromEntries(quantityKeys.map((key) => [key, 0]))
  )

  const totalItems = Object.values(quantities).reduce((sum, q) => sum + q, 0)
  const totalPrice = totalItems * product.price
  const minOrder = product.minOrder && product.minOrder > 1 ? product.minOrder : 1

  const updateQty = (key: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[key] || 0
      let next = current + delta
      if (delta > 0 && current === 0) {
        // First unit of a line item must satisfy the minimum order quantity.
        next = minOrder
      } else if (delta < 0 && next > 0 && next < minOrder) {
        // Can't sit between 0 and the minimum — drop the line item instead.
        next = 0
      }
      return { ...prev, [key]: Math.max(0, next) }
    })
  }

  const handleAddToCart = () => {
    quantityKeys.forEach((key) => {
      const qty = quantities[key] || 0
      if (qty > 0) addToCart(product, key === NO_COLOUR_KEY ? undefined : key, qty)
    })
    setShowAdded(true)
    setTimeout(() => setShowAdded(false), 2000)
    setQuantities(Object.fromEntries(quantityKeys.map((key) => [key, 0])))
  }

  const isEstimate = product.includeShip?.toLowerCase().includes('estimate')
  const includesShip = product.includeShip?.toLowerCase().includes('includes shipping')

  return (
    <div className="container mx-auto px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href="/"
        className="label-mono mb-8 inline-flex items-center gap-1.5 text-steel-600 transition-colors hover:text-ink-900"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        Back to Catalogue
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-14">
        {/* Gallery */}
        <div>
          <div className="relative aspect-square overflow-hidden rounded-md border border-ink-900/10 bg-fog-light">
            {imagesLoading ? (
              <div className="flex h-full w-full items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-steel-200 border-t-beacon-500" />
              </div>
            ) : images.length > 0 ? (
              <button
                type="button"
                onClick={() => setShowLightbox(true)}
                className="block h-full w-full cursor-zoom-in"
                aria-label={`View larger images of ${product.name}`}
              >
                <img
                  src={images[currentImageIndex]}
                  alt={`${product.name} — image ${currentImageIndex + 1} of ${images.length}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Package size={56} className="text-steel-300" strokeWidth={1.5} aria-hidden="true" />
              </div>
            )}

            {product.category && (
              <span className="stamp stamp-ink pointer-events-none absolute left-3 top-3 z-10">
                {product.category}
              </span>
            )}
          </div>

          {hasMultipleImages && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentImageIndex(idx)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-md border transition-colors ${
                    idx === currentImageIndex ? 'border-beacon-500' : 'border-ink-900/10 hover:border-ink-900/30'
                  }`}
                  aria-label={`View image ${idx + 1}`}
                  aria-current={idx === currentImageIndex}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info panel */}
        <div>
          {product.productId && <p className="stamp mb-4">{product.productId}</p>}

          <h1 className="text-4xl sm:text-5xl">{product.name}</h1>

          <p className="mt-4 font-mono text-3xl font-bold text-ink-900">
            GH₵ {product.price.toFixed(2)}
          </p>

          {product.description && (
            <p className="mt-4 max-w-prose text-sm leading-relaxed text-steel-600">
              {product.description}
            </p>
          )}

          {isEstimate ? (
            <p className="stamp stamp-beacon mt-4">
              <Truck size={11} aria-hidden="true" />
              Shipping estimate on arrival
            </p>
          ) : includesShip && product.shipping ? (
            <p className="stamp mt-4">
              <Truck size={11} aria-hidden="true" />
              Ship GH₵ {product.shipping.toFixed(2)} per item
            </p>
          ) : null}

          {/* Quantity grid */}
          <div className="mt-8 space-y-3 border-t border-ink-900/10 pt-6">
            {minOrder > 1 && (
              <p className="label-mono text-beacon-700">Minimum order: {minOrder} units</p>
            )}
            {colours
              ? colours.map((colour) => (
                  <div
                    key={colour}
                    className="flex items-center justify-between gap-4 rounded-md border border-ink-900/10 px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-ink-900">{colour}</p>
                      <p className="font-mono text-xs text-steel-600">GH₵ {product.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-1 rounded-md border border-ink-900/15">
                      <button
                        onClick={() => updateQty(colour, -1)}
                        className="p-2 text-steel-600 transition-colors hover:bg-fog hover:text-ink-900"
                        aria-label={`Decrease quantity of ${colour}`}
                      >
                        <Minus size={15} strokeWidth={2.5} />
                      </button>
                      <span
                        className="w-8 text-center font-mono text-sm font-semibold"
                        aria-label={`Quantity: ${quantities[colour] || 0}`}
                      >
                        {quantities[colour] || 0}
                      </span>
                      <button
                        onClick={() => updateQty(colour, 1)}
                        className="p-2 text-steel-600 transition-colors hover:bg-fog hover:text-ink-900"
                        aria-label={`Increase quantity of ${colour}`}
                      >
                        <Plus size={15} strokeWidth={2.5} />
                      </button>
                    </div>
                  </div>
                ))
              : (
                  <div className="flex items-center justify-between gap-4 rounded-md border border-ink-900/10 px-4 py-3">
                    <p className="label-mono">Quantity</p>
                    <div className="flex items-center gap-1 rounded-md border border-ink-900/15">
                      <button
                        onClick={() => updateQty(NO_COLOUR_KEY, -1)}
                        className="p-2 text-steel-600 transition-colors hover:bg-fog hover:text-ink-900"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={15} strokeWidth={2.5} />
                      </button>
                      <span
                        className="w-8 text-center font-mono text-sm font-semibold"
                        aria-label={`Quantity: ${quantities[NO_COLOUR_KEY] || 0}`}
                      >
                        {quantities[NO_COLOUR_KEY] || 0}
                      </span>
                      <button
                        onClick={() => updateQty(NO_COLOUR_KEY, 1)}
                        className="p-2 text-steel-600 transition-colors hover:bg-fog hover:text-ink-900"
                        aria-label="Increase quantity"
                      >
                        <Plus size={15} strokeWidth={2.5} />
                      </button>
                    </div>
                  </div>
                )}
          </div>

          {/* Summary bar */}
          <div className="sticky bottom-4 mt-6 flex items-center justify-between gap-4 rounded-md border border-ink-900/10 bg-white/95 p-4 shadow-md backdrop-blur-sm">
            <div>
              <p className="label-mono">
                {totalItems} {totalItems === 1 ? 'item' : 'items'} selected
              </p>
              <p className="font-mono text-lg font-bold text-ink-900">GH₵ {totalPrice.toFixed(2)}</p>
            </div>
            <button
              onClick={handleAddToCart}
              disabled={totalItems === 0 || !product.inStock}
              className={`btn shrink-0 px-5 py-3 ${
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
                  Add to Cart
                </>
              )}
            </button>
          </div>

          {/* Footer info */}
          <div className="mt-8 border-t border-dashed border-ink-900/15 pt-6">
            {product.productId && (
              <>
                <p className="label-mono mb-2">Consignment ID</p>
                <Barcode seed={`product-${product.productId}`} className="mb-2" />
                <p className="font-mono text-xs text-steel-600">{product.productId}</p>
              </>
            )}
            <p className="mt-4 text-xs leading-relaxed text-steel-600">
              Sourced to order from China, inspected before dispatch, shipped by air or sea.
            </p>
          </div>
        </div>
      </div>

      {showLightbox && (
        <ImageLightbox
          images={images}
          currentIndex={currentImageIndex}
          onClose={() => setShowLightbox(false)}
          onNext={() => setCurrentImageIndex((prev) => (prev + 1) % images.length)}
          onPrev={() => setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)}
          productName={product.name}
        />
      )}
    </div>
  )
}
