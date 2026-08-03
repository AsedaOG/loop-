import type { Metadata, Viewport } from 'next'
import { Big_Shoulders_Display, IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { CartProvider } from '@/context/CartContext'

/**
 * Brand type stack (guide §03):
 *  - Big Shoulders Display — wordmark, headlines, section titles. Uppercase only.
 *  - IBM Plex Mono — taglines, labels, prices, tracking data. Uppercase, wide.
 *  - IBM Plex Sans — running body copy. The guide names only two faces; long
 *    product descriptions set in mono are punishing to read, so we extend with
 *    Plex Mono's own superfamily sibling to stay inside the type system.
 */
const display = Big_Shoulders_Display({
  subsets: ['latin'],
  weight: ['600', '700', '800', '900'],
  variable: '--font-display',
  display: 'swap',
})

const sans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
})

const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'SHIPDONS LOGISTICS — Sourced, shipped, delivered',
    template: '%s — Shipdons Logistics',
  },
  description:
    'Shipdons Logistics sources quality goods from China and delivers them to Ghana. Pre-order from our catalogue, or shop stock already landed and available in Ghana.',
}

export const viewport: Viewport = {
  themeColor: '#0E1B2A',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body className="bg-fog">
        <CartProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-beacon-500 focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:uppercase focus:tracking-label focus:text-ink-900"
          >
            Skip to content
          </a>

          <Header />

          <main id="main" className="min-h-screen">
            {children}
          </main>

          <Footer />
        </CartProvider>
      </body>
    </html>
  )
}
