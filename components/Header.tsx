'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShoppingCart, User, Phone, Info, MapPin, Package } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import ShipdonsLockup from './ShipdonsLockup'

const NAV = [
  { href: '/available-in-ghana', label: 'In Ghana', icon: MapPin },
  { href: '/bundles', label: 'Bundles', icon: Package },
  { href: '/about', label: 'About', icon: Info },
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/contact', label: 'Contact', icon: Phone },
]

export default function Header() {
  const { getTotalItems } = useCart()
  const pathname = usePathname()
  const totalItems = getTotalItems()

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink-900 shadow-lg">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main">
        <div className="flex h-[72px] items-center justify-between gap-4">
          <Link
            href="/"
            className="shrink-0 transition-opacity hover:opacity-80"
            aria-label="Shipdons Logistics — home"
          >
            <ShipdonsLockup size="md" tone="light" />
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">
            {NAV.map(({ href, label, icon: Icon }) => {
              const isActive = pathname === href

              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-2 rounded-md px-2.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-label transition-colors sm:px-3 ${
                    isActive ? 'bg-white/10 text-beacon-500' : 'text-steel-500 hover:text-white'
                  }`}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span className="hidden lg:inline">{label}</span>
                  <span className="sr-only lg:hidden">{label}</span>
                </Link>
              )
            })}

            {/* Cart is the primary utility action — held apart by a rule. */}
            <Link
              href="/cart"
              aria-current={pathname === '/cart' ? 'page' : undefined}
              className="relative ml-1 flex items-center gap-2 border-l border-white/15 py-2 pl-3 font-mono text-[11px] font-semibold uppercase tracking-label text-white transition-colors hover:text-beacon-500 sm:ml-2 sm:pl-4"
            >
              <ShoppingCart size={20} aria-hidden="true" />
              <span className="hidden lg:inline">Cart</span>
              <span className="sr-only lg:hidden">Cart</span>

              {totalItems > 0 && (
                <span
                  className="absolute -top-1 left-4 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-beacon-500 px-1 font-mono text-[10px] font-bold text-ink-900 sm:left-5"
                  aria-hidden="true"
                >
                  {totalItems}
                </span>
              )}
              {totalItems > 0 && (
                <span className="sr-only">{totalItems} items in cart</span>
              )}
            </Link>
          </div>
        </div>
      </nav>
    </header>
  )
}
