'use client'

import { useEffect, useState } from 'react'
import ProductGrid from '@/components/ProductGrid'
import Hero from '@/components/Hero'
import SearchBar from '@/components/SearchBar'
import { Product } from '@/lib/airtable'
import { Loader2 } from 'lucide-react'

// Fisher-Yates shuffle algorithm
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export default function Home() {
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch('/api/products')
        const data = await response.json()

        // Filter out "Available In Ghana" and "BUNDLES" products from main page
        // These have their own dedicated pages
        const products = data.products.filter(
          (product: Product) =>
            product.category !== 'Available In Ghana' &&
            product.category !== 'BUNDLES'
        )

        // Randomize product order
        const shuffledProducts = shuffleArray<Product>(products)
        setAllProducts(shuffledProducts)
        setFilteredProducts(shuffledProducts)
      } catch (error) {
        console.error('Error fetching products:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredProducts(allProducts)
    } else {
      const query = searchQuery.toLowerCase()
      const filtered = allProducts.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query)
      )
      setFilteredProducts(filtered)
    }
  }, [searchQuery, allProducts])

  const clearSearch = () => {
    setSearchQuery('')
  }

  return (
    <>
      <Hero />

      <section id="products" className="container mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow mb-5 max-w-md">
              <span className="eyebrow-num">02</span>
              <span>The Catalogue</span>
            </p>
            <h2 className="text-4xl sm:text-5xl">Pre-order Manifest</h2>
            <p className="mt-4 max-w-prose text-sm leading-relaxed text-steel-600">
              Sourced to order from China, inspected before dispatch, shipped by air or sea.
            </p>
          </div>

          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onClear={clearSearch}
            className="w-full lg:max-w-sm"
          />
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-4 py-24">
            <Loader2 className="animate-spin text-beacon-500" size={32} aria-hidden="true" />
            <p className="label-mono">Loading manifest</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <ProductGrid products={filteredProducts} />
        ) : (
          <div className="border border-dashed border-steel-300 bg-white/60 px-6 py-20 text-center">
            <h3 className="text-2xl">No match on the manifest</h3>
            <p className="mt-2 text-sm text-steel-600">
              Nothing matches &ldquo;{searchQuery}&rdquo;.
            </p>
            <button onClick={clearSearch} className="btn-ink mt-7">
              Clear Search
            </button>
          </div>
        )}
      </section>
    </>
  )
}
