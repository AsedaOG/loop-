'use client'

import { useDynamicImages } from '@/hooks/useDynamicImages'
import { Package } from 'lucide-react'

interface CartItemImageProps {
  recordId: string
  productName: string
  fallbackImage?: string
  className?: string
}

export default function CartItemImage({
  recordId,
  productName,
  fallbackImage,
  className = "w-20 h-20 sm:w-24 sm:h-24"
}: CartItemImageProps) {
  const { images, isLoading } = useDynamicImages(recordId)

  const imageUrl = images.length > 0 ? images[0] : fallbackImage

  if (isLoading) {
    return (
      <div
        className={`${className} flex flex-shrink-0 items-center justify-center rounded-sm border border-ink-900/10 bg-fog-light`}
      >
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-steel-200 border-t-beacon-500" />
      </div>
    )
  }

  return (
    <div
      className={`${className} flex-shrink-0 overflow-hidden rounded-sm border border-ink-900/10 bg-fog-light`}
    >
      {imageUrl ? (
        <img src={imageUrl} alt={productName} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-steel-400">
          <Package size={24} strokeWidth={1.5} aria-hidden="true" />
        </div>
      )}
    </div>
  )
}
