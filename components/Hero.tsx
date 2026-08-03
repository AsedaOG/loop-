import Link from 'next/link'
import { ArrowRight, MapPin, Package } from 'lucide-react'

/**
 * The opening consignment panel. Ink ground, blueprint grid, corner ID stamps —
 * the composition is a shipping document, and Beacon appears only three times
 * (eyebrow, rule, primary CTA) to hold under the 10% signal budget.
 */
export default function Hero() {
  return (
    <section className="on-ink relative overflow-hidden border-b border-white/10 bg-ink-900 blueprint">
      <span className="absolute left-6 top-5 hidden font-mono text-[10px] uppercase tracking-label text-steel-500 sm:block">
        Origin · CHN
      </span>
      <span className="absolute right-6 top-5 hidden font-mono text-[10px] uppercase tracking-label text-steel-500 sm:block">
        Dest · GHA
      </span>

      <div className="container mx-auto px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <div className="max-w-4xl">
          <p className="eyebrow mb-8">
            <span className="eyebrow-num">01</span>
            <span>China to Ghana · Pre-order &amp; landed stock</span>
          </p>

          <h1 className="text-6xl text-white sm:text-7xl lg:text-8xl">
            Sourced. Shipped.
            <span className="block text-beacon-500">Delivered.</span>
          </h1>

          <div className="mt-8 h-px w-32 bg-beacon-500" aria-hidden="true" />

          <p className="mt-8 max-w-prose text-lg leading-relaxed text-steel-500">
            We source quality goods from China, inspect them before they leave, and land them in
            Ghana. Pre-order from the catalogue, or take what is already here.
          </p>

          <div className="mt-12 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a href="#products" className="btn-beacon">
              Browse Catalogue
              <ArrowRight size={16} aria-hidden="true" />
            </a>

            <Link href="/available-in-ghana" className="btn-outline-light">
              <MapPin size={16} aria-hidden="true" />
              Available In Ghana
            </Link>

            <Link href="/bundles" className="btn-outline-light">
              <Package size={16} aria-hidden="true" />
              Bundles
            </Link>
          </div>
        </div>
      </div>

      <span className="absolute bottom-5 right-6 hidden font-mono text-[10px] uppercase tracking-label text-steel-500 sm:block">
        SD · 0417 · Rev A
      </span>
    </section>
  )
}
