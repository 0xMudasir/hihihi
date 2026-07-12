import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import PageTransition from '../components/PageTransition'
import Polaroid from '../components/Polaroid'
import Doodle from '../components/Doodle'
import DoodleArrowCTA from '../components/DoodleArrowCTA'
import { DOODLES } from '../components/Doodle'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

/**
 * Page 2 — The Polaroids.
 * Two overlapping photos with hand-drawn arrows + margin notes, a loose circle
 * doodle around the whole cluster, and a little blush heart that pops when she
 * hovers or taps a photo.
 */

const HEART_PATH = DOODLES.heart.paths[0]

/** A polaroid that pops a small blush heart beside it on hover/tap. */
function LovedPolaroid({
  src,
  alt,
  rotate,
  heartSide,
  className,
}: {
  src: string
  alt: string
  rotate: number
  heartSide: 'left' | 'right'
  className?: string
}) {
  const [active, setActive] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  // Tap → show the heart briefly, then let it fade (mobile has no hover).
  const flash = () => {
    setActive(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setActive(false), 1300)
  }

  return (
    <div
      className={`relative ${className ?? ''}`}
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
      onPointerDown={flash}
    >
      <Polaroid src={src} alt={alt} rotate={rotate} ratio={0.82} />
      <motion.svg
        viewBox="0 0 100 92"
        aria-hidden="true"
        className={`pointer-events-none absolute -top-4 h-8 w-8 text-blush ${
          heartSide === 'right' ? '-right-5' : '-left-5'
        }`}
        initial={false}
        animate={{
          opacity: active ? 1 : 0,
          scale: active ? 1 : 0.5,
          y: active ? -4 : 4,
        }}
        transition={{ type: 'spring', stiffness: 400, damping: 18 }}
      >
        <path d={HEART_PATH} fill="currentColor" />
      </motion.svg>
    </div>
  )
}

export default function Polaroids() {
  const reduced = usePrefersReducedMotion()
  const d = (v: number) => (reduced ? 0 : v)

  return (
    <PageTransition>
      <div className="flex min-h-screen flex-col items-center overflow-x-clip px-5 py-16">
        <motion.h1
          initial={{ opacity: 0, y: reduced ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0.001 : 0.8, ease: 'easeOut' }}
          className="mb-10 text-center font-display text-xl font-light italic tracking-wide text-parchment sm:text-2xl"
        >
          Some days I keep on purpose.
        </motion.h1>

        {/* The cluster stage — percentage-positioned so it scales down cleanly. */}
        <div className="relative mx-auto aspect-[3/4] w-full max-w-[360px] sm:max-w-[420px]">
          {/* loose circle around the whole thing, drawn on */}
          <Doodle
            name="circleFrame"
            color="blush"
            strokeWidth={2}
            className="absolute left-[-8%] top-[14%] h-[64%] w-[116%] text-blush/50"
            duration={1.1}
            delay={d(0.6)}
          />

          {/* Photo A — her-1 (tilt lives on the Polaroid so hover can straighten it) */}
          <motion.div
            className="absolute left-[3%] top-[8%] z-10 w-[52%]"
            initial={{ opacity: 0, y: reduced ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: d(0.3), duration: reduced ? 0.001 : 0.7, ease: 'easeOut' }}
          >
            <LovedPolaroid
              src="/images/her-1.jpg"
              alt="you"
              rotate={-7}
              heartSide="left"
            />
          </motion.div>

          {/* Photo B — her-2 (tilt lives on the Polaroid so hover can straighten it) */}
          <motion.div
            className="absolute right-[3%] top-[34%] z-20 w-[52%]"
            initial={{ opacity: 0, y: reduced ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: d(0.55), duration: reduced ? 0.001 : 0.7, ease: 'easeOut' }}
          >
            <LovedPolaroid
              src="/images/her-2.jpg"
              alt="you again"
              rotate={7}
              heartSide="right"
            />
          </motion.div>

          {/* Note 1 → points down-left at Photo A */}
          <motion.div
            className="absolute right-[-1%] top-[-2%] z-30 w-[46%] text-right"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: d(1.3), duration: reduced ? 0.001 : 0.6 }}
          >
            <p className="font-hand text-lg leading-tight text-blush">
              this face. this exact face.
            </p>
            <div className="flex justify-end">
              <span style={{ transform: 'rotate(148deg)' }} className="mt-1 inline-block">
                <Doodle name="arrow" color="blush" className="h-7 w-14" delay={d(1.6)} />
              </span>
            </div>
          </motion.div>

          {/* Note 2 → points up-right at Photo B */}
          <motion.div
            className="absolute bottom-[-1%] left-[-1%] z-30 w-[50%]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: d(1.6), duration: reduced ? 0.001 : 0.6 }}
          >
            <span style={{ transform: 'rotate(-28deg)' }} className="mb-1 inline-block">
              <Doodle name="arrow" color="blush" className="h-7 w-14" delay={d(1.9)} />
            </span>
            <p className="font-hand text-lg leading-tight text-blush">
              i still think about this day
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: d(2.1), duration: reduced ? 0.001 : 0.7 }}
          className="mt-12"
        >
          <DoodleArrowCTA to="/why" label="here's why" />
        </motion.div>
      </div>
    </PageTransition>
  )
}
