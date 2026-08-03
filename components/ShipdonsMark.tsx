/**
 * The consignment seal — the SHIPDONS icon mark.
 *
 * Geometry is fixed (brand guide §01): a stamped badge, an inset keyline, four
 * registration dots, and a route chevron interrupted by a stencil bridge — the
 * material gap a real cut stencil needs so the letterform holds together.
 *
 * Never rotate, stretch, recolour, or place on a beacon field.
 * Minimum size: 24px.
 */
type MarkVariant = 'solid' | 'reversed' | 'mono'

interface ShipdonsMarkProps {
  className?: string
  /**
   * `solid` — ink badge, beacon detail. For fog, white and paper grounds.
   * `reversed` — white badge, ink detail. For ink and photographic grounds.
   * `mono` — single colour, inherits `currentColor`. No badge fill or dots.
   */
  variant?: MarkVariant
  title?: string
}

const PALETTE: Record<MarkVariant, { badge: string; detail: string; bridge: string }> = {
  solid: { badge: '#0E1B2A', detail: '#F5541D', bridge: '#0E1B2A' },
  reversed: { badge: '#FFFFFF', detail: '#0E1B2A', bridge: '#FFFFFF' },
  mono: { badge: 'none', detail: 'currentColor', bridge: 'none' },
}

export default function ShipdonsMark({
  className = '',
  variant = 'solid',
  title,
}: ShipdonsMarkProps) {
  const { badge, detail, bridge } = PALETTE[variant]
  const isMono = variant === 'mono'

  return (
    <svg
      viewBox="0 0 256 256"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {title ? <title>{title}</title> : null}

      {/* Badge */}
      <rect
        x="8"
        y="8"
        width="240"
        height="240"
        rx="54"
        fill={isMono ? 'none' : badge}
        stroke={isMono ? detail : 'none'}
        strokeWidth={isMono ? 8 : undefined}
      />

      {/* Inline keyline — the stamp border */}
      <rect
        x="28"
        y="28"
        width="200"
        height="200"
        rx="38"
        fill="none"
        stroke={detail}
        strokeWidth="6"
      />

      {/* Registration dots */}
      {!isMono &&
        [
          [40, 40],
          [216, 40],
          [40, 216],
          [216, 216],
        ].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" fill={detail} />)}

      {/* Route chevron */}
      <path
        d="M 92,68 L 172,128 L 92,188"
        fill="none"
        stroke={detail}
        strokeWidth="26"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Stencil bridge across the chevron tip */}
      {!isMono && (
        <rect
          x="160"
          y="118"
          width="18"
          height="20"
          fill={bridge}
          transform="rotate(-32 169 128)"
        />
      )}
    </svg>
  )
}
