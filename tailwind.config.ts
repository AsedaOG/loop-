import type { Config } from 'tailwindcss'

/**
 * SHIPDONS LOGISTICS design tokens.
 *
 * Palette rules (derived from measured WCAG contrast, see brand guide §02):
 *  - `steel` is legible on ink grounds only (5.63:1). On fog/white it drops to
 *    2.67:1 — use `steel-dark` for secondary text on light grounds instead.
 *  - `beacon` text works on ink (5.1:1) but not on fog (2.95:1). Light grounds
 *    use `beacon-700` (5.16:1).
 *  - A beacon fill carries ink-navy text (5.1:1), never white (3.4:1).
 *  - Beacon is a signal, never a ground: keep it under ~10% of any composition.
 */
const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0E1B2A',
          950: '#08111B',
          900: '#0E1B2A', // Ink Navy — primary
          800: '#152A3D', // Ink 2 — raised panels on ink
          700: '#1D3852',
          600: '#274A6B',
        },
        beacon: {
          DEFAULT: '#F5541D',
          900: '#7F2909',
          800: '#96310B',
          700: '#B33A0D', // beacon text on light grounds
          600: '#D6440F', // beacon fill, hover
          500: '#F5541D', // Beacon — signal
          400: '#F87A4E',
          200: '#FBC7B2',
          100: '#FDE4DA',
          50: '#FEF1EC',
        },
        steel: {
          DEFAULT: '#8C93A1',
          700: '#4A515D',
          600: '#5C6472', // Steel Dark — secondary text on light grounds
          500: '#8C93A1', // Steel — secondary text on ink grounds
          400: '#A8AEB9',
          300: '#C6CAD2',
          200: '#DDE0E5',
          100: '#E7E9EC',
          50: '#F4F5F6',
        },
        fog: {
          DEFAULT: '#EDEFEF',
          light: '#F6F7F7',
        },
        paper: {
          DEFAULT: '#F3ECDD', // documents only — waybills, labels, manifests
          light: '#FBF8F0',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Impact', 'Haettenschweiler', 'sans-serif'],
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      // Finer steps than Tailwind's default scale, for hairline rules and
      // stamp keylines that need to sit just under 10-20% ink.
      opacity: {
        8: '0.08',
        12: '0.12',
        15: '0.15',
        35: '0.35',
        45: '0.45',
        55: '0.55',
        65: '0.65',
        85: '0.85',
        97: '0.97',
      },
      letterSpacing: {
        // Utility face is set wide (+8 to +14%), display face tight (0 to -1%).
        stencil: '0.28em',
        label: '0.18em',
        tag: '0.12em',
        display: '-0.01em',
      },
      borderRadius: {
        // Stamped, not soft. Overrides Tailwind's default scale on purpose.
        none: '0',
        sm: '2px',
        DEFAULT: '3px',
        md: '4px',
        lg: '6px',
        xl: '8px',
        '2xl': '10px',
        '3xl': '12px',
        full: '9999px',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(14, 27, 42, 0.06)',
        DEFAULT: '0 1px 3px rgba(14, 27, 42, 0.08), 0 1px 2px rgba(14, 27, 42, 0.04)',
        md: '0 4px 12px rgba(14, 27, 42, 0.08)',
        lg: '0 12px 28px rgba(14, 27, 42, 0.12)',
        xl: '0 24px 48px rgba(14, 27, 42, 0.16)',
        '2xl': '0 32px 64px rgba(14, 27, 42, 0.2)',
        keyline: '0 0 0 1px rgba(14, 27, 42, 0.08)',
      },
      maxWidth: {
        prose: '68ch',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(-12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        stampIn: {
          '0%': { opacity: '0', transform: 'scale(1.4) rotate(-6deg)' },
          '60%': { opacity: '1', transform: 'scale(0.96) rotate(-2deg)' },
          '100%': { opacity: '1', transform: 'scale(1) rotate(-2deg)' },
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'stamp-in': 'stampIn 0.45s cubic-bezier(0.2, 0.8, 0.3, 1) both',
      },
    },
  },
  plugins: [],
}
export default config
