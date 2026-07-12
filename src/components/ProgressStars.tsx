import { DOODLES } from './Doodle'

/**
 * The persistent bottom-left progress mark: 7 tiny hand-drawn stars, filled as
 * she advances through the journey. Deliberately subtle — blush at 40%.
 */

const STAR_PATH = DOODLES.star.paths[0]
const TOTAL = 7

export default function ProgressStars({
  current,
  total = TOTAL,
}: {
  current: number // 0-based index of the current page
  total?: number
}) {
  return (
    <div
      className="pointer-events-none fixed bottom-4 left-4 z-20 flex gap-1.5 opacity-40"
      aria-hidden="true"
    >
      {Array.from({ length: total }).map((_, i) => {
        const reached = i <= current
        return (
          <svg
            key={i}
            viewBox="0 0 100 100"
            className="h-3 w-3 text-blush"
          >
            <path
              d={STAR_PATH}
              fill={reached ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth={reached ? 0 : 6}
              strokeLinejoin="round"
            />
          </svg>
        )
      })}
    </div>
  )
}
