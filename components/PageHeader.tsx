import { ReactNode } from 'react'

/**
 * The ink-navy band that opens every interior page.
 *
 * Consistent anatomy across pages so the user always knows where they are:
 * numbered eyebrow → display title → steel standfirst → optional actions,
 * with corner ID stamps that read as container markings.
 */
interface PageHeaderProps {
  /** Two-digit section number in the eyebrow, e.g. "02". */
  index: string
  eyebrow: string
  title: string
  description?: string
  /** Mono stamp shown at the top-right of the band on larger screens. */
  stamp?: string
  children?: ReactNode
}

export default function PageHeader({
  index,
  eyebrow,
  title,
  description,
  stamp,
  children,
}: PageHeaderProps) {
  return (
    <header className="on-ink relative overflow-hidden border-b border-white/10 bg-ink-900 blueprint">
      {stamp && (
        <span className="absolute right-6 top-5 hidden font-mono text-[10px] uppercase tracking-label text-steel-500 sm:block">
          {stamp}
        </span>
      )}

      <div className="container mx-auto px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <p className="eyebrow mb-6 max-w-2xl">
          <span className="eyebrow-num">{index}</span>
          <span>{eyebrow}</span>
        </p>

        <h1 className="max-w-4xl text-5xl text-white sm:text-6xl lg:text-7xl">{title}</h1>

        {description && (
          <p className="mt-6 max-w-prose text-base leading-relaxed text-steel-500">{description}</p>
        )}

        {children && <div className="mt-8">{children}</div>}
      </div>
    </header>
  )
}
