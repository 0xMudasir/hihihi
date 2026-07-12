import { useMemo } from 'react'
import type { CSSProperties, ReactNode } from 'react'

/**
 * A piece of paper. Everything that holds content sits on one of these:
 * parchment, a small random tilt (-3deg..3deg), slightly irregular corner
 * radii, a soft drop shadow, and a faint paper tooth. Default ink is midnight
 * (never pure black); headings opt into rosewood themselves.
 *
 * Root is `relative` so washi tape / doodles can be dropped on as children.
 */

// Very low-opacity fractal-noise, multiplied over the paper for tooth.
const PAPER_NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

function randBetween(min: number, max: number) {
  return Math.random() * (max - min) + min
}

type PaperCardProps = {
  children: ReactNode
  className?: string
  /** fixed tilt in degrees; omit for a random -3..3 */
  rotate?: number
  style?: CSSProperties
}

export default function PaperCard({
  children,
  className = '',
  rotate,
  style,
}: PaperCardProps) {
  // Computed once per mount so the paper doesn't twitch on re-render.
  const { tilt, radius } = useMemo(
    () => ({
      tilt: rotate ?? randBetween(-3, 3),
      radius: `${randBetween(9, 18).toFixed(1)}px ${randBetween(9, 18).toFixed(
        1,
      )}px ${randBetween(9, 18).toFixed(1)}px ${randBetween(9, 18).toFixed(1)}px`,
    }),
    [rotate],
  )

  return (
    <div
      className={`relative bg-parchment text-midnight shadow-[0_14px_40px_-16px_rgba(0,0,0,0.7)] ring-1 ring-rosewood/10 ${className}`}
      style={{
        transform: `rotate(${tilt}deg)`,
        borderRadius: radius,
        ...style,
      }}
    >
      {/* paper tooth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-multiply"
        style={{ backgroundImage: PAPER_NOISE, borderRadius: radius }}
      />
      {/* soft warm top highlight, like light falling on the sheet */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-starlight/20 to-transparent"
        style={{ borderRadius: radius }}
      />
      <div className="relative">{children}</div>
    </div>
  )
}
