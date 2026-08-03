/**
 * Decorative barcode strip for waybill/manifest surfaces.
 *
 * Bar widths are derived from the seed string rather than randomised, so the
 * server and client render identical markup (no hydration mismatch) and a given
 * order always stamps the same pattern.
 */
interface BarcodeProps {
  seed?: string
  className?: string
}

const WIDTHS = [2, 4, 1, 3, 2, 1, 5, 2, 3, 1, 2, 4, 1, 1, 3, 2, 4, 1, 2, 3, 1, 5, 2, 1, 3, 2, 4, 1, 2, 3]

export default function Barcode({ seed = 'shipdons', className = '' }: BarcodeProps) {
  const offset = Array.from(seed).reduce((acc, char) => acc + char.charCodeAt(0), 0)

  return (
    <div className={`flex h-8 items-stretch gap-[2px] ${className}`} aria-hidden="true">
      {WIDTHS.map((base, i) => (
        <span
          key={i}
          className="block bg-ink-900"
          style={{ width: `${(((base + offset + i) % 5) + 1) * 2}px` }}
        />
      ))}
    </div>
  )
}
