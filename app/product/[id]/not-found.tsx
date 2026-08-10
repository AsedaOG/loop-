import Link from 'next/link'
import { PackageSearch } from 'lucide-react'

export default function ProductNotFound() {
  return (
    <div className="container mx-auto px-4 py-24 text-center sm:px-6 lg:px-8">
      <PackageSearch size={44} className="mx-auto text-steel-400" strokeWidth={1.5} aria-hidden="true" />
      <h1 className="mt-6 text-4xl">Not on the manifest</h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-steel-600">
        This product doesn&rsquo;t exist or may have been removed from the catalogue.
      </p>
      <Link href="/" className="btn-ink mt-9 inline-flex">
        Browse Catalogue
      </Link>
    </div>
  )
}
