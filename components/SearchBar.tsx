'use client'

import { Search, X } from 'lucide-react'

/**
 * Shared product search field. The home page and the Available In Ghana page
 * keep their own fetch/filter state (see CLAUDE.md) — this is only the input.
 */
interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  onClear: () => void
  placeholder?: string
  /** Rendered as the field's accessible label. */
  label?: string
  className?: string
}

export default function SearchBar({
  value,
  onChange,
  onClear,
  placeholder = 'Search by name or description',
  label = 'Search products',
  className = '',
}: SearchBarProps) {
  return (
    <div className={`relative ${className}`}>
      <label htmlFor="product-search" className="sr-only">
        {label}
      </label>

      <Search
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-steel-600"
        size={18}
        aria-hidden="true"
      />

      <input
        id="product-search"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="field py-4 pl-12 pr-12 font-mono text-sm tracking-tag placeholder:normal-case placeholder:tracking-normal [&::-webkit-search-cancel-button]:appearance-none"
      />

      {value && (
        <button
          type="button"
          onClick={onClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-steel-600 transition-colors hover:text-ink-900"
          aria-label="Clear search"
        >
          <X size={18} />
        </button>
      )}
    </div>
  )
}
