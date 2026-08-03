'use client'

import { SlidersHorizontal } from 'lucide-react'

interface ProductFilterProps {
  categories: string[]
  selectedCategory: string
  onCategoryChange: (category: string) => void
}

export default function ProductFilter({
  categories,
  selectedCategory,
  onCategoryChange,
}: ProductFilterProps) {
  return (
    <div className="flex flex-col gap-3 border-y border-ink-900/10 py-4 sm:flex-row sm:items-center sm:gap-5">
      <label
        htmlFor="category-filter"
        className="label-mono flex items-center gap-2 text-ink-900"
      >
        <SlidersHorizontal size={15} strokeWidth={2.5} aria-hidden="true" />
        Filter by type
      </label>

      <select
        id="category-filter"
        value={selectedCategory}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="field w-full cursor-pointer py-2.5 font-mono text-xs uppercase tracking-tag sm:w-auto sm:min-w-[240px]"
      >
        <option value="all">All Products</option>
        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
    </div>
  )
}
