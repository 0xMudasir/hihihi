import { motion } from 'framer-motion'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

/**
 * Hand-drawn doodle library. Every shape is stroke-only, wobbly on purpose,
 * round caps, weight ~2–2.5. They are meant to be *drawn on* — so in use they
 * slightly overlap the paper edges (svg is overflow-visible).
 *
 * Colors come from `currentColor`; set it with the `color` prop (blush /
 * rosewood / starlight) or any text-* class via className.
 */

export type DoodleName =
  | 'heart'
  | 'arrow'
  | 'star'
  | 'squiggle'
  | 'underline'
  | 'circleFrame'

type DoodleDef = { viewBox: string; paths: string[] }

export const DOODLES: Record<DoodleName, DoodleDef> = {
  heart: {
    viewBox: '0 0 100 92',
    paths: [
      'M50 84 C 18 62, 6 40, 20 24 C 31 11, 47 15, 50 31 C 53 15, 70 11, 81 24 C 95 41, 80 63, 50 84 Z',
    ],
  },
  // Shaft + two head strokes → reads as a hand-drawn pointer. Rotate to aim it.
  arrow: {
    viewBox: '0 0 120 64',
    paths: [
      'M8 44 C 34 14, 74 12, 106 30',
      'M106 30 L 90 20',
      'M106 30 L 92 44',
    ],
  },
  star: {
    viewBox: '0 0 100 100',
    paths: [
      'M50 6 L60 36.3 L91.8 36.4 L66.2 55.3 L75.9 85.6 L50 67 L24.1 85.6 L33.8 55.3 L8.2 36.4 L40 36.3 Z',
    ],
  },
  squiggle: {
    viewBox: '0 0 124 30',
    paths: ['M6 16 C 20 2, 30 28, 44 15 C 58 3, 68 27, 82 15 C 96 4, 108 27, 118 14'],
  },
  underline: {
    viewBox: '0 0 140 20',
    paths: ['M6 11 C 42 3, 82 19, 134 7'],
  },
  // A loose loop that overshoots its own start — draws a circle around a cluster.
  circleFrame: {
    viewBox: '0 0 220 160',
    paths: [
      'M62 26 C 20 40, 8 92, 42 122 C 82 154, 172 150, 198 108 C 216 78, 200 32, 148 20 C 108 10, 72 16, 46 34',
    ],
  },
}

const COLOR_CLASS: Record<string, string> = {
  blush: 'text-blush',
  rosewood: 'text-rosewood',
  starlight: 'text-starlight',
}

type DoodleProps = {
  name: DoodleName
  color?: 'blush' | 'rosewood' | 'starlight'
  strokeWidth?: number
  className?: string
  /** seconds before drawing begins */
  delay?: number
  /** seconds the draw-on takes */
  duration?: number
  /** draw when it scrolls into view (true) vs draw immediately on mount (false) */
  onView?: boolean
  /** turn the draw-on animation off entirely and just render the finished doodle */
  animate?: boolean
}

export default function Doodle({
  name,
  color = 'blush',
  strokeWidth = 2.25,
  className = 'w-8 h-8',
  delay = 0,
  duration = 0.6,
  onView = true,
  animate = true,
}: DoodleProps) {
  const reduced = usePrefersReducedMotion()
  const def = DOODLES[name]
  const shouldDraw = animate && !reduced

  // whileInView draws as it scrolls in; otherwise draw on mount. Reduced-motion
  // or animate=false → just show the finished doodle.
  const drawProps = shouldDraw
    ? onView
      ? {
          initial: { pathLength: 0, opacity: 0 },
          whileInView: { pathLength: 1, opacity: 1 },
          viewport: { once: true, amount: 0.5 as const },
        }
      : {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 1 },
        }
    : { initial: false as const, animate: { pathLength: 1, opacity: 1 } }

  return (
    <svg
      viewBox={def.viewBox}
      fill="none"
      aria-hidden="true"
      className={`${COLOR_CLASS[color]} block overflow-visible ${className}`}
    >
      {def.paths.map((d, i) => (
        <motion.path
          key={i}
          d={d}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          {...drawProps}
          transition={{
            duration,
            delay: delay + i * 0.12,
            ease: 'easeInOut',
          }}
        />
      ))}
    </svg>
  )
}
