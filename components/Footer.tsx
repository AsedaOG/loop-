import Link from 'next/link'
import ShipdonsLockup from './ShipdonsLockup'

const QUICK_LINKS = [
  { href: '/', label: 'All Products' },
  { href: '/available-in-ghana', label: 'Available In Ghana' },
  { href: '/bundles', label: 'Bundles' },
  { href: '/about', label: 'About Us' },
  { href: '/profile', label: 'Create Profile' },
  { href: '/contact', label: 'Contact Us' },
  { href: '/cart', label: 'Shopping Cart' },
]

const CONTACT = [
  { href: 'mailto:importscoop@gmail.com', label: 'importscoop@gmail.com' },
  { href: 'tel:0267608944', label: '0267 608 944' },
]

export default function Footer() {
  return (
    <footer className="on-ink border-t border-white/10 bg-ink-900 blueprint">
      <div className="container mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          {/* Manifesto */}
          <div>
            <ShipdonsLockup size="md" tone="light" />

            <p className="mt-6 max-w-prose text-sm leading-relaxed text-steel-500">
              <span className="text-beacon-500">Don</span> is the old word for a master — someone
              whose word is final because the work has already proven it. Paired with the plainest
              verb in the trade, it says exactly what the seal backs up: freight handled by people
              who have earned the right to be trusted with it.
            </p>
          </div>

          <nav aria-label="Footer">
            <h2 className="label-mono mb-5 text-steel-500">Navigate</h2>
            <ul className="space-y-3">
              {QUICK_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-fog transition-colors hover:text-beacon-500"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="label-mono mb-5 text-steel-500">Contact</h2>
            <ul className="space-y-3">
              {CONTACT.map(({ href, label }) => (
                <li key={href}>
                  <a
                    href={href}
                    className="font-mono text-sm tracking-tag text-fog transition-colors hover:text-beacon-500"
                  >
                    {label}
                  </a>
                </li>
              ))}
              <li className="font-mono text-sm tracking-tag text-steel-500">Accra · Ghana</li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-8 font-mono text-[10px] uppercase tracking-label text-steel-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Shipdons Logistics · All rights reserved</span>
          <span className="hidden md:inline">
            Ink #0E1B2A · Beacon #F5541D · Steel #8C93A1 · Fog #EDEFEF
          </span>
        </div>
      </div>
    </footer>
  )
}
