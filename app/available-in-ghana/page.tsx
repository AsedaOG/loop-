'use client'

import { useEffect, useState } from 'react'
import ProductGrid from '@/components/ProductGrid'
import SearchBar from '@/components/SearchBar'
import PageHeader from '@/components/PageHeader'
import { Product } from '@/lib/airtable'
import { Loader2 } from 'lucide-react'
import Link from 'next/link'

// Fisher-Yates shuffle algorithm
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export default function AvailableInGhanaPage() {
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch('/api/products')
        const data = await response.json()

        // Filter products to show only "Available In Ghana" category
        const ghanaProducts = data.products.filter(
          (product: Product) => product.category === 'Available In Ghana'
        )

        // Randomize product order
        const shuffledProducts = shuffleArray<Product>(ghanaProducts)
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
      <PageHeader
        index="03"
        eyebrow="Landed stock · GH"
        title="Available In Ghana"
        description="Already cleared, already here. These items ship domestically for immediate delivery — no sourcing wait, no sea freight."
        stamp="Dest · GHA · In stock"
      />

      <section className="container mx-auto px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          onClear={clearSearch}
          className="mb-10 w-full max-w-lg"
        />

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-4 py-24">
            <Loader2 className="animate-spin text-beacon-500" size={32} aria-hidden="true" />
            <p className="label-mono">Loading manifest</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <ProductGrid products={filteredProducts} />
        ) : (
          <div className="border border-dashed border-steel-300 bg-white/60 px-6 py-20 text-center">
            {searchQuery ? (
              <>
                <h3 className="text-2xl">No match in landed stock</h3>
                <p className="mt-2 text-sm text-steel-600">
                  Nothing matches &ldquo;{searchQuery}&rdquo;.
                </p>
                <button onClick={clearSearch} className="btn-ink mt-7">
                  Clear Search
                </button>
              </>
            ) : (
              <>
                <h3 className="text-2xl">Nothing landed right now</h3>
                <p className="mt-2 text-sm text-steel-600">
                  No stock is in Ghana at the moment — the pre-order catalogue is still open.
                </p>
                <Link href="/#products" className="btn-ink mt-7">
                  Browse Catalogue
                </Link>
              </>
            )}
          </div>
        )}
      </section>
    </>
  )
}
