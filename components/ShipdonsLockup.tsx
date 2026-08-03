import ShipdonsMark from './ShipdonsMark'

/**
 * The full lockup: seal + wordmark + rule + tagline.
 *
 * The wordmark is set in live text rather than SVG paths so it stays crisp,
 * selectable and responsive. Clear space is one stencil-arm width (≈0.25× the
 * mark) on all sides — the `gap` and surrounding padding carry it.
 */
type LockupSize = 'sm' | 'md' | 'lg'

interface ShipdonsLockupProps {
  className?: string
  size?: LockupSize
  /** `light` for ink grounds, `dark` for fog/white/paper grounds. */
  tone?: 'light' | 'dark'
}

const SIZES: Record<LockupSize, { mark: string; word: string; tag: string; gap: string }> = {
  sm: { mark: 'h-7 w-7', word: 'text-lg', tag: 'text-[7px]', gap: 'gap-2' },
  md: { mark: 'h-10 w-10', word: 'text-[28px]', tag: 'text-[9px]', gap: 'gap-3' },
  lg: { mark: 'h-16 w-16 sm:h-20 sm:w-20', word: 'text-5xl sm:text-6xl', tag: 'text-xs', gap: 'gap-4' },
}

export default function ShipdonsLockup({
  className = '',
  size = 'md',
  tone = 'dark',
}: ShipdonsLockupProps) {
  const s = SIZES[size]
  const isLight = tone === 'light'

  return (
    <span className={`inline-flex items-center ${s.gap} ${className}`}>
      <ShipdonsMark variant={isLight ? 'reversed' : 'solid'} className={`${s.mark} shrink-0`} />

      <span className="flex flex-col">
        <span
          className={`font-display font-extrabold uppercase leading-[0.85] tracking-[0.04em] ${s.word} ${
            isLight ? 'text-white' : 'text-ink-900'
          }`}
        >
          Shipdons
        </span>
        <span
          className={`mt-1 border-t-2 border-beacon-500 pt-1 font-mono font-medium uppercase leading-none tracking-[0.4em] ${s.tag} ${
            isLight ? 'text-steel-500' : 'text-steel-600'
          }`}
        >
          Logistics
        </span>
      </span>
    </span>
  )
}
