import Link from 'next/link'
import type { Metadata } from 'next'
import { Package, Shield, Plane, Ship, MessageCircle, MapPin, ArrowRight } from 'lucide-react'
import PageHeader from '@/components/PageHeader'

export const metadata: Metadata = {
  title: 'About',
  description:
    'Shipdons Logistics sources quality goods from China, inspects them before dispatch, and delivers to Ghana by air or sea.',
}

const PROMISES = [
  {
    icon: Shield,
    title: 'Inspected Before Dispatch',
    body: 'We check and verify your goods before they leave China, so what you ordered is what arrives. Nothing ships unseen.',
  },
  {
    icon: MapPin,
    title: 'Landed Stock In Ghana',
    body: 'Need it now? Some items are already cleared and held locally for immediate delivery.',
    link: { href: '/available-in-ghana', label: 'Browse landed stock' },
  },
  {
    icon: MessageCircle,
    title: 'Custom Sourcing',
    body: 'Not in the catalogue? Send us the specification and we will source it, quote it, and ship it.',
    link: { href: '/contact', label: 'Send a request' },
  },
  {
    icon: Package,
    title: 'Freight On Your Terms',
    body: 'Air freight when it is urgent, sea freight when volume matters more than speed. You choose per order.',
  },
]

const FREIGHT = [
  {
    icon: Plane,
    mode: 'Air Freight',
    note: 'Fast lane',
    points: ['Shortest transit time', 'Best for urgent or low-volume orders', 'Higher cost per kilo'],
  },
  {
    icon: Ship,
    mode: 'Sea Freight',
    note: 'Bulk lane',
    points: ['Lowest cost per kilo', 'Best for bulk and heavy goods', 'Longer transit time'],
  },
]

export default function AboutPage() {
  return (
    <>
      <PageHeader
        index="06"
        eyebrow="Who we are"
        title="Freight handled by people who don't lose it"
        description="Shipdons Logistics sources quality goods from China and delivers them to Ghana. Pre-order from the catalogue, request something specific, or take stock that has already landed."
        stamp="Origin CHN · Dest GHA"
      />

      <div className="container mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        {/* What we do */}
        <section className="mb-20">
          <p className="eyebrow mb-6 max-w-md">
            <span className="eyebrow-num">01</span>
            <span>What we do</span>
          </p>

          <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-start lg:gap-14">
            <h2 className="text-4xl sm:text-5xl">The Route, End To End</h2>

            <div className="space-y-5 text-base leading-relaxed text-steel-600">
              <p>
                We specialise in sourcing high-quality products from China and delivering them
                directly to clients in Ghana. The catalogue is open for{' '}
                <strong className="font-semibold text-ink-900">pre-order</strong>, which is how you
                reach premium goods at import prices rather than retail ones.
              </p>
              <p>
                If what you need is not listed, we take{' '}
                <strong className="font-semibold text-ink-900">personalised requests</strong>. Send
                the specification and we will find it, price it, and put it on the next shipment.
              </p>
            </div>
          </div>
        </section>

        {/* Promises */}
        <section className="mb-20">
          <p className="eyebrow mb-6 max-w-md">
            <span className="eyebrow-num">02</span>
            <span>Why ship with us</span>
          </p>

          <h2 className="mb-10 text-4xl sm:text-5xl">Four Things We Guarantee</h2>

          <div className="grid gap-px overflow-hidden rounded-md border border-ink-900/10 bg-ink-900/10 sm:grid-cols-2">
            {PROMISES.map(({ icon: Icon, title, body, link }) => (
              <div key={title} className="bg-white p-7 sm:p-8">
                <Icon
                  size={26}
                  className="text-beacon-700"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <h3 className="mt-5 text-2xl">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-steel-600">{body}</p>

                {link && (
                  <Link
                    href={link.href}
                    className="mt-5 inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-label text-beacon-700 transition-colors hover:text-ink-900"
                  >
                    {link.label}
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Freight modes */}
        <section className="mb-20">
          <p className="eyebrow mb-6 max-w-md">
            <span className="eyebrow-num">03</span>
            <span>Freight modes</span>
          </p>

          <h2 className="mb-3 text-4xl sm:text-5xl">Two Lanes Out Of China</h2>
          <p className="mb-10 max-w-prose text-sm leading-relaxed text-steel-600">
            Goods sourced from China ship one of two ways. Pick per order — speed or cost.
          </p>

          <div className="grid gap-5 md:grid-cols-2">
            {FREIGHT.map(({ icon: Icon, mode, note, points }) => (
              <div
                key={mode}
                className="on-ink relative overflow-hidden rounded-md bg-ink-900 p-8 corrugated"
              >
                <span className="absolute right-5 top-5 font-mono text-[10px] uppercase tracking-label text-steel-500">
                  {note}
                </span>

                <Icon size={30} className="text-beacon-500" strokeWidth={1.75} aria-hidden="true" />

                <h3 className="mt-5 text-3xl text-white">{mode}</h3>

                <ul className="mt-6 space-y-3">
                  {points.map((point) => (
                    <li
                      key={point}
                      className="flex gap-3 border-t border-white/10 pt-3 text-sm text-steel-500"
                    >
                      <span className="font-mono text-beacon-500" aria-hidden="true">
                        —
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="rounded-md border border-ink-900/10 bg-white p-10 text-center shadow-sm sm:p-14">
          <h2 className="text-4xl sm:text-5xl">Ready To Load?</h2>
          <p className="mx-auto mt-4 max-w-prose text-sm leading-relaxed text-steel-600">
            Browse the catalogue, or tell us exactly what you need and we will source it.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/" className="btn-beacon">
              Browse Catalogue
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/contact" className="btn-outline">
              Contact Us
            </Link>
          </div>
        </section>
      </div>
    </>
  )
}
