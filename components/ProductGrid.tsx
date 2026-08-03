'use client'

import { Product } from '@/lib/airtable'
import ProductCard from './ProductCard'
import ProductFilter from './ProductFilter'
import { useState, useMemo } from 'react'
import { PackageSearch } from 'lucide-react'

interface ProductGridProps {
  products: Product[]
}

export default function ProductGrid({ products }: ProductGridProps) {
  const [selectedCategory, setSelectedCategory] = useState('all')

  // Get unique categories from products
  const categories = useMemo(() => {
    const cats = products
      .map((p) => p.category)
      .filter((cat): cat is string => Boolean(cat))
    return Array.from(new Set(cats)).sort()
  }, [products])

  // Filter products based on selected category
  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'all') {
      return products
    }
    return products.filter((p) => p.category === selectedCategory)
  }, [products, selectedCategory])

  if (products.length === 0) {
    return (
      <div className="border border-dashed border-steel-300 bg-white/60 px-6 py-20 text-center">
        <PackageSearch
          size={40}
          className="mx-auto text-steel-400"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <h3 className="mt-5 text-2xl">Nothing on the manifest</h3>
        <p className="mt-2 text-sm text-steel-600">
          No products are listed right now. Check back shortly.
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="mb-8">
        <ProductFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />
      </div>

      {filteredProducts.length === 0 ? (
        <div className="border border-dashed border-steel-300 bg-white/60 px-6 py-20 text-center">
          <PackageSearch
            size={40}
            className="mx-auto text-steel-400"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <h3 className="mt-5 text-2xl">No products in this type</h3>
          <p className="mt-2 text-sm text-steel-600">Try the full catalogue instead.</p>
          <button onClick={() => setSelectedCategory('all')} className="btn-ink mt-7">
            View All Products
          </button>
        </div>
      ) : (
        <>
          <p
            className="label-mono mb-6"
            aria-live="polite"
          >
            {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'} listed
          </p>

          <div
            id="products"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 lg:gap-6"
          >
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </>
  )
}
