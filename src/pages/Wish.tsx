import { useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import PageTransition from '../components/PageTransition'
import Polaroid from '../components/Polaroid'
import DoodleArrowCTA from '../components/DoodleArrowCTA'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

/**
 * Page 6 — The Wish.
 * Press and hold anywhere. The candle lights, a wobbly ring fills, and the
 * stars gather toward the flame over 3 seconds. Complete it and the flame
 * flares, starlight scatters, and the way to the last page opens. Let go early
 * and it dims back down — gently, no penalty.
 */

const DURATION = 3000 // ms to make a wish
type Status = 'idle' | 'holding' | 'releasing' | 'done'

export default function Wish() {
  const reduced = usePrefersReducedMotion()
  const [status, setStatus] = useState<Status>('idle')
  const [progress, setProgress] = useState(0)
  const raf = useRef(0)
  const progressRef = useRef(0)

  const setP = (p: number) => {
    progressRef.current = p
    setProgress(p)
  }

  const startHold = (e: React.PointerEvent) => {
    if (status === 'done') return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    cancelAnimationFrame(raf.current)
    setStatus('holding')
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / DURATION)
      setP(p)
      if (p >= 1) {
        setStatus('done')
        return
      }
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }

  const endHold = () => {
    if (status !== 'holding') return
    cancelAnimationFrame(raf.current)
    setStatus('releasing')
    const t0 = performance.now()
    const startP = progressRef.current
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / 450)
      setP(startP * (1 - k))
      if (k < 1) raf.current = requestAnimationFrame(tick)
      else setStatus('idle')
    }
    raf.current = requestAnimationFrame(tick)
  }

  const done = status === 'done'
  const lit = status === 'holding' || done
  const holding = status === 'holding'

  // Stars that gather toward the flame as the wish fills.
  const stars = useMemo(
    () =>
      Array.from({ length: reduced ? 10 : 22 }).map((_, i) => {
        const a = (i / (reduced ? 10 : 22)) * Math.PI * 2 + Math.random()
        const r = 130 + Math.random() * 220
        return {
          dx: Math.cos(a) * r,
          dy: Math.sin(a) * r,
          size: 1.5 + Math.random() * 2,
          burstX: Math.cos(a) * (r + 260),
          burstY: Math.sin(a) * (r + 260) - 120,
        }
      }),
    [reduced],
  )

  return (
    <PageTransition>
      <div
        onPointerDown={startHold}
        onPointerUp={endHold}
        onPointerCancel={endHold}
        onContextMenu={(e) => e.preventDefault()}
        className="relative flex min-h-[100svh] cursor-pointer touch-none select-none flex-col items-center justify-center overflow-x-clip px-6 py-16"
        style={{ WebkitTouchCallout: 'none' } as React.CSSProperties}
      >
        {/* central glow that intensifies as the wish fills */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[38%] -z-0 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,244,214,0.5) 0%, rgba(255,244,214,0) 62%)',
            opacity: (done ? 0.55 : progress * 0.45),
            transition: 'opacity 300ms ease-out',
          }}
        />

        {/* gathering stars (hidden once we burst) */}
        {!done && (
          <div className="pointer-events-none absolute inset-0 -z-0">
            {stars.map((s, i) => (
              <span
                key={i}
                className="absolute rounded-full bg-starlight"
                style={{
                  left: '50%',
                  top: '38%',
                  width: s.size,
                  height: s.size,
                  opacity: 0.25 + progress * 0.7,
                  transform: `translate(-50%,-50%) translate(${s.dx * (1 - progress)}px, ${
                    s.dy * (1 - progress)
                  }px)`,
                  transitionProperty: 'transform, opacity',
                  transitionDuration: holding ? '0ms' : '450ms',
                  transitionTimingFunction: 'ease-out',
                }}
              />
            ))}
          </div>
        )}

        {/* burst on completion */}
        {done && (
          <div className="pointer-events-none absolute inset-0 -z-0">
            {stars.map((s, i) => (
              <motion.span
                key={i}
                className="absolute rounded-full bg-starlight"
                style={{ left: '50%', top: '38%', width: s.size + 1, height: s.size + 1 }}
                initial={{ x: '-50%', y: '-50%', opacity: 1 }}
                animate={{
                  x: `calc(-50% + ${s.burstX}px)`,
                  y: `calc(-50% + ${s.burstY}px)`,
                  opacity: 0,
                }}
                transition={{ duration: reduced ? 0.001 : 1.3, ease: 'easeOut' }}
              />
            ))}
          </div>
        )}

        {/* the candle + progress ring */}
        <div className="relative z-10 mb-6">
          <Candle lit={lit} progress={progress} done={done} reduced={reduced} />
        </div>

        {/* instruction → becomes the completion line */}
        <div className="relative z-10 h-24 text-center">
          {!done ? (
            <motion.div
              animate={{ opacity: 1 }}
              className="flex flex-col items-center gap-1"
            >
              <p className="font-hand text-xl text-blush">close your eyes. make it. i&rsquo;ll wait.</p>
              <p className="font-hand text-base text-blush/50">(press and hold — anywhere)</p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: reduced ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduced ? 0 : 0.5, duration: reduced ? 0.001 : 0.9 }}
              className="font-display text-xl font-light italic leading-snug text-parchment sm:text-2xl"
            >
              <p>Whatever you wished for &mdash;</p>
              <p>I hope I&rsquo;m somewhere in it.</p>
            </motion.div>
          )}
        </div>

        {/* her-5, centered and small */}
        <div className="relative z-10 mt-4">
          <Polaroid
            src="/images/her-5.jpg"
            alt="you"
            rotate={-4}
            ratio={0.82}
            className="w-40"
            tape={{ corner: 'top-right', variant: 'blush' }}
          />
        </div>

        {/* the way forward, once the wish is made */}
        <div className="relative z-10 mt-10 h-16">
          {done && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: reduced ? 0 : 1.4, duration: reduced ? 0.001 : 0.8 }}
            >
              <DoodleArrowCTA to="/cake" label="one more thing" />
            </motion.div>
          )}
        </div>
      </div>
    </PageTransition>
  )
}

/** Hand-drawn candle with a flame that grows while lit and a ring that fills. */
function Candle({
  lit,
  progress,
  done,
  reduced,
}: {
  lit: boolean
  progress: number
  done: boolean
  reduced: boolean
}) {
  // flame scale: grows a little as the wish fills; flares on completion
  const flameScale = done ? 1.25 : 0.7 + progress * 0.4

  return (
    <svg viewBox="0 0 220 300" className="h-64 w-48 overflow-visible">
      {/* progress ring — a wobbly hand-drawn near-circle around the flame */}
      <path
        d="M110 34 C 158 32, 188 66, 188 116 C 190 166, 156 198, 110 198 C 62 200, 32 164, 32 116 C 30 66, 64 34, 110 34"
        fill="none"
        stroke="#E8A9B8"
        strokeWidth="3"
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray={100}
        strokeDashoffset={100 * (1 - progress)}
        opacity={progress > 0.001 ? 0.9 : 0}
        style={{ transition: 'opacity 300ms ease-out', filter: 'drop-shadow(0 0 4px rgba(232,169,184,0.6))' }}
      />

      {/* flame — warm and bright, with a glow that flares on completion */}
      <motion.g
        style={{
          transformBox: 'fill-box',
          transformOrigin: 'bottom center',
          filter: done
            ? 'drop-shadow(0 0 14px rgba(255,244,214,0.95)) drop-shadow(0 0 30px rgba(232,169,184,0.6))'
            : lit
              ? 'drop-shadow(0 0 9px rgba(255,244,214,0.75))'
              : 'none',
        }}
        animate={
          reduced
            ? { scale: lit ? flameScale : 0, opacity: lit ? 1 : 0 }
            : lit
              ? {
                  scale: [flameScale, flameScale * 1.06, flameScale * 0.97, flameScale],
                  opacity: 1,
                }
              : { scale: 0, opacity: 0 }
        }
        transition={
          reduced
            ? { duration: 0.001 }
            : lit
              ? {
                  // scale flickers forever; opacity fades in ONCE (no repeat)
                  scale: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' },
                  opacity: { duration: 0.4, ease: 'easeOut' },
                }
              : { duration: 0.4 }
        }
      >
        <path
          d="M110 94 C 126 116, 123 146, 110 158 C 97 146, 94 116, 110 94 Z"
          fill="url(#flameGrad)"
        />
        <path
          d="M110 114 C 119 130, 117 148, 110 156 C 103 148, 101 130, 110 114 Z"
          fill="#FFF4D6"
        />
      </motion.g>

      {/* wick */}
      <path d="M110 168 L110 156" stroke="#3a2418" strokeWidth="3" strokeLinecap="round" />

      {/* candle body */}
      <path
        d="M92 172 Q92 168 96 168 L124 168 Q128 168 128 172 L128 268 Q128 272 124 272 L96 272 Q92 272 92 268 Z"
        fill="url(#waxGrad)"
        stroke="#6E1F35"
        strokeWidth="2.2"
      />
      {/* a little wax drip, hand-drawn */}
      <path
        d="M119 176 C 123 186, 122 196, 119 202"
        fill="none"
        stroke="#6E1F35"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.5"
      />

      <defs>
        <linearGradient id="flameGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF4D6" />
          <stop offset="60%" stopColor="#F3E7D8" />
          <stop offset="100%" stopColor="#E8A9B8" />
        </linearGradient>
        <linearGradient id="waxGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F3E7D8" />
          <stop offset="100%" stopColor="#E8A9B8" />
        </linearGradient>
      </defs>
    </svg>
  )
}
