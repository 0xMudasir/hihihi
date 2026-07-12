import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import WashiTape from './WashiTape'
import type { TapeCorner } from './WashiTape'

/**
 * A photo as a polaroid: parchment frame, thicker bottom margin, a Caveat
 * caption in that margin. Hover/tap lifts it 4px and eases its tilt toward 0.
 *
 * If the image is missing or fails to load, it renders the spec's graceful
 * fallback — a soft dark-rose gradient block captioned "photo loading…" — so
 * the layout never breaks.
 */

function randBetween(min: number, max: number) {
  return Math.random() * (max - min) + min
}

type PolaroidProps = {
  src?: string
  alt: string
  caption?: string
  /** fixed tilt in degrees; omit for random -4..4 */
  rotate?: number
  /** photo aspect ratio, width/height. Default 1 (square-ish) */
  ratio?: number
  className?: string
  /** convenience: drape one tape on the frame */
  tape?: { corner?: TapeCorner; variant?: 'blush' | 'rosewood' }
  /** anything extra to overlay on the frame (doodles, more tape) */
  children?: ReactNode
}

export default function Polaroid({
  src,
  alt,
  caption,
  rotate,
  ratio = 1,
  className = '',
  tape,
  children,
}: PolaroidProps) {
  const [failed, setFailed] = useState(false)
  const tilt = useMemo(() => rotate ?? randBetween(-4, 4), [rotate])
  const showPlaceholder = !src || failed

  return (
    <motion.figure
      initial={{ rotate: tilt, y: 0 }}
      whileHover={{ rotate: 0, y: -4 }}
      whileTap={{ rotate: 0, y: -4 }}
      transition={{ type: 'spring', stiffness: 220, damping: 20 }}
      className={`relative m-0 w-56 max-w-full select-none bg-parchment p-3 pb-9 shadow-[0_16px_40px_-18px_rgba(0,0,0,0.75)] ring-1 ring-rosewood/10 ${className}`}
    >
      <div
        className="relative overflow-hidden bg-velvet"
        style={{ aspectRatio: String(ratio) }}
      >
        {showPlaceholder ? (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-rosewood via-velvet to-midnight">
            <span className="font-hand text-lg text-blush/80">photo loading…</span>
          </div>
        ) : (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            draggable={false}
            onError={() => setFailed(true)}
            className="h-full w-full object-cover"
          />
        )}
      </div>

      {caption && (
        <figcaption className="mt-2 text-center font-hand text-lg leading-none text-rosewood">
          {caption}
        </figcaption>
      )}

      {tape && <WashiTape corner={tape.corner} variant={tape.variant} />}
      {children}
    </motion.figure>
  )
}
