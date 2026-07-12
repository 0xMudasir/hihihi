/**
 * A strip of washi tape draped across a corner (or edge) of a photo or note.
 * Two variants: blush at 60% opacity, rosewood at 40%. Absolutely positioned,
 * so the parent must be `relative` (PaperCard and Polaroid both are).
 */

export type TapeCorner =
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'top'
  | 'bottom'

type WashiTapeProps = {
  corner?: TapeCorner
  variant?: 'blush' | 'rosewood'
  /** override size, e.g. "w-20 h-6" */
  className?: string
}

// Position + tilt each corner so the strip drapes across it convincingly.
const CORNER: Record<TapeCorner, string> = {
  'top-left': 'top-0 left-0 -translate-x-[38%] -translate-y-1/2 rotate-45',
  'top-right': 'top-0 right-0 translate-x-[38%] -translate-y-1/2 -rotate-45',
  'bottom-left': 'bottom-0 left-0 -translate-x-[38%] translate-y-1/2 -rotate-45',
  'bottom-right': 'bottom-0 right-0 translate-x-[38%] translate-y-1/2 rotate-45',
  top: 'top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-2',
  bottom: 'bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 -rotate-1',
}

const VARIANT: Record<'blush' | 'rosewood', string> = {
  blush: 'bg-blush/60',
  rosewood: 'bg-rosewood/40',
}

export default function WashiTape({
  corner = 'top-left',
  variant = 'blush',
  className = 'w-16 h-6',
}: WashiTapeProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute z-20 rounded-[2px] shadow-[0_2px_6px_-3px_rgba(0,0,0,0.5)] ${VARIANT[variant]} ${CORNER[corner]} ${className}`}
    >
      {/* faint lengthwise sheen so it reads as tape, not a flat block */}
      <div className="absolute inset-0 rounded-[2px] bg-gradient-to-b from-starlight/25 via-transparent to-rosewood/10" />
    </div>
  )
}
