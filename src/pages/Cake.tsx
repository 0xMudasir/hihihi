import { useMemo, useRef, useState } from 'react'
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion'
import PageTransition from '../components/PageTransition'
import Polaroid from '../components/Polaroid'
import PaperCard from '../components/PaperCard'
import CakeArt from '../components/CakeArt'
import { useSky } from '../sky/SkyContext'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { evaluateCut, halfPolygons, toClipPath } from '../lib/cut'
import type { Pt, Rect } from '../lib/cut'

/**
 * Page 7 — The Cake. The finale.
 *
 * A hand-drawn knife trails the cursor/finger on a spring. She drags across the
 * cake; if the cut spans it, the cake splits along the exact line she drew, the
 * two halves fall away, the candles smoke out, and a burst of starlight rises
 * and merges into the persistent sky. The cake becomes the sky.
 */

const FRAME = 'min(86vw, 340px)'
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

type Fx = {
  a: Pt
  b: Pt
  pos: Pt[]
  neg: Pt[]
  perp: Pt
  center: Pt
  candles: Pt[]
  particles: { x: number; dx: number; dy: number; size: number; dur: number; delay: number }[]
}

export default function Cake() {
  const reduced = usePrefersReducedMotion()
  const { setFinale } = useSky()

  const stageRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null) // the coordinate frame for the cut
  const cakeRef = useRef<HTMLDivElement>(null)
  const cutting = useRef(false)
  const pointsRef = useRef<Pt[]>([])

  const [points, setPoints] = useState<Pt[]>([])
  const [phase, setPhase] = useState<'idle' | 'cut'>('idle')
  const [fx, setFx] = useState<Fx | null>(null)
  const [fails, setFails] = useState(0)
  const [showKnife, setShowKnife] = useState(false)
  const [lineFading, setLineFading] = useState(false)

  // Knife follows the pointer on a spring, and swings with its own momentum.
  const mx = useMotionValue(-100)
  const my = useMotionValue(-100)
  const sx = useSpring(mx, { stiffness: 300, damping: 26, mass: 0.6 })
  const sy = useSpring(my, { stiffness: 300, damping: 26, mass: 0.6 })
  const vx = useVelocity(sx)
  const swing = useTransform(vx, (v) => clamp(v * 0.018, -22, 22))
  const rot = useSpring(swing, { stiffness: 120, damping: 11 })

  const localPoint = (e: React.PointerEvent): Pt => {
    const r = frameRef.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const onPointerMove = (e: React.PointerEvent) => {
    if (phase === 'cut') return
    const p = localPoint(e)
    mx.set(p.x)
    my.set(p.y)
    if (!showKnife) setShowKnife(true)
    if (cutting.current) {
      pointsRef.current.push(p)
      setPoints(pointsRef.current.slice())
    }
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (phase === 'cut') return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const p = localPoint(e)
    mx.set(p.x)
    my.set(p.y)
    setShowKnife(true)
    setLineFading(false)
    cutting.current = true
    pointsRef.current = [p]
    setPoints([p])
  }

  const buildFx = (a: Pt, b: Pt, cake: Rect): Fx => {
    const { pos, neg, perp } = halfPolygons(a, b)
    const center = { x: cake.x + cake.w / 2, y: cake.y + cake.h / 2 }
    // candle tops, mapped from the cake's 300x300 viewBox into stage pixels
    const candles = [126, 150, 174].map((cx) => ({
      x: cake.x + (cx / 300) * cake.w,
      y: cake.y + (60 / 300) * cake.h,
    }))
    const n = reduced ? 12 : 34
    const particles = Array.from({ length: n }).map(() => ({
      x: center.x + (Math.random() - 0.5) * cake.w * 0.7,
      dx: (Math.random() - 0.5) * 220,
      dy: -(300 + Math.random() * 420),
      size: 2 + Math.random() * 2.5,
      dur: 1.6 + Math.random() * 1.4,
      delay: Math.random() * 0.5,
    }))
    return { a, b, pos, neg, perp, center, candles, particles }
  }

  const doCut = (a: Pt, b: Pt, cake: Rect) => {
    setFx(buildFx(a, b, cake))
    setPhase('cut')
    setFinale(true) // the sky brightens; more shooting stars
  }

  const endCut = () => {
    if (!cutting.current) return
    cutting.current = false
    const pts = pointsRef.current
    const frame = frameRef.current!.getBoundingClientRect()
    const cr = cakeRef.current!.getBoundingClientRect()
    const cake: Rect = {
      x: cr.left - frame.left,
      y: cr.top - frame.top,
      w: cr.width,
      h: cr.height,
    }
    const { valid, a, b } = evaluateCut(pts, cake)
    if (valid) {
      doCut(a, b, cake)
    } else {
      setFails((f) => f + 1)
      // let the drawn line fade, then clear it — no scolding
      setLineFading(true)
      window.setTimeout(() => {
        setPoints([])
        setLineFading(false)
      }, 450)
    }
  }

  // trailing cut line: segments fade toward the tail
  const segments = useMemo(() => {
    const segs: { x1: number; y1: number; x2: number; y2: number; o: number }[] = []
    for (let i = 1; i < points.length; i++) {
      segs.push({
        x1: points[i - 1].x,
        y1: points[i - 1].y,
        x2: points[i].x,
        y2: points[i].y,
        o: 0.15 + 0.85 * (i / points.length),
      })
    }
    return segs
  }, [points])

  const note = fails >= 3 ? 'all the way across, my love.' : 'go on. cut it.'
  const isCut = phase === 'cut'

  return (
    <PageTransition>
      <div
        ref={stageRef}
        onPointerMove={onPointerMove}
        onPointerDown={onPointerDown}
        onPointerUp={endCut}
        onPointerCancel={endCut}
        className="relative flex min-h-[100svh] w-full touch-none select-none flex-col items-center overflow-hidden"
        style={{ cursor: isCut ? 'auto' : 'none' }}
      >
        {/* her-6, taped at the top */}
        <div className="pointer-events-none z-20 mt-10">
          <Polaroid
            src="/images/her-6.jpg"
            alt="the birthday girl"
            caption="the birthday girl."
            rotate={-3}
            ratio={0.82}
            className="w-32"
            tape={{ corner: 'top-right', variant: 'blush' }}
          />
        </div>

        {/* cake stage — the coordinate frame for the cut */}
        <div ref={frameRef} className="relative w-full flex-1">
          {/* the whole cake, before the cut */}
          {!isCut && (
            <div
              ref={cakeRef}
              className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2"
              style={{ width: FRAME, height: FRAME }}
            >
              <CakeArt lit />
            </div>
          )}

          {/* the two halves, falling away along her cut line */}
          {isCut && fx && (
            <>
              {[
                { poly: fx.pos, dir: 1 },
                { poly: fx.neg, dir: -1 },
              ].map((half, i) => (
                <motion.div
                  key={i}
                  className="absolute inset-0"
                  style={{ clipPath: toClipPath(half.poly) }}
                  initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                  animate={{
                    x: fx.perp.x * 70 * half.dir,
                    y: fx.perp.y * 70 * half.dir + 360,
                    rotate: 16 * half.dir,
                    opacity: 0,
                  }}
                  transition={{ duration: reduced ? 0.001 : 0.75, ease: [0.4, 0, 1, 1] }}
                >
                  <div
                    className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2"
                    style={{ width: FRAME, height: FRAME }}
                  >
                    <CakeArt lit={false} />
                  </div>
                </motion.div>
              ))}
            </>
          )}

          {/* live trailing cut line */}
          {points.length > 1 && (
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              style={{ opacity: lineFading ? 0 : 1, transition: 'opacity 450ms ease-out' }}
            >
              {segments.map((s, i) => (
                <line
                  key={i}
                  x1={s.x1}
                  y1={s.y1}
                  x2={s.x2}
                  y2={s.y2}
                  stroke="#6E1F35"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  opacity={s.o}
                />
              ))}
            </svg>
          )}

          {/* the flash along the cut, the smoke, the rising starlight */}
          {isCut && fx && (
            <>
              {/* starlight flash catching the blade */}
              <motion.svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              >
                <line
                  x1={fx.a.x}
                  y1={fx.a.y}
                  x2={fx.b.x}
                  y2={fx.b.y}
                  stroke="#FFF4D6"
                  strokeWidth={4}
                  strokeLinecap="round"
                  style={{ filter: 'drop-shadow(0 0 8px rgba(255,244,214,0.9))' }}
                />
              </motion.svg>

              {/* two smoke wisps curling up from the candles */}
              {fx.candles.slice(0, 2).map((c, i) => (
                <motion.svg
                  key={i}
                  className="pointer-events-none absolute h-24 w-10"
                  style={{ left: c.x - 20, top: c.y - 84 }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: reduced ? 0 : [0, 0.5, 0], y: -30 }}
                  transition={{ duration: 2, ease: 'easeOut', delay: 0.1 + i * 0.2 }}
                  viewBox="0 0 40 100"
                >
                  <path
                    d="M20 96 C 10 80, 30 70, 20 54 C 12 40, 28 30, 20 12"
                    fill="none"
                    stroke="#E8A9B8"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </motion.svg>
              ))}

              {/* starlight rising into the real sky */}
              <div className="pointer-events-none absolute inset-0">
                {fx.particles.map((p, i) => (
                  <motion.span
                    key={i}
                    className="absolute rounded-full bg-starlight"
                    style={{ left: p.x, top: fx.center.y, width: p.size, height: p.size }}
                    initial={{ x: 0, y: 0, opacity: 0 }}
                    animate={{ x: p.dx, y: p.dy, opacity: [0, 1, 0] }}
                    transition={{ duration: reduced ? 0.001 : p.dur, delay: p.delay, ease: 'easeOut' }}
                  />
                ))}
              </div>
            </>
          )}

          {/* the final message, revealed underneath.
              Centering lives on this static wrapper; framer animates the child
              (its inline transform would otherwise clobber the -translate). */}
          {isCut && (
            <div className="absolute left-1/2 top-[46%] w-[min(90vw,460px)] -translate-x-1/2 -translate-y-1/2">
              <motion.div
                initial={{ opacity: 0, y: reduced ? 0 : 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduced ? 0 : 0.6, duration: reduced ? 0.001 : 1 }}
              >
                <PaperCard rotate={-1.5} className="px-7 py-9 text-center">
                  <p className="font-display text-2xl font-light italic leading-tight text-rosewood">
                    Happy birthday.
                  </p>
                  <p className="mt-4 font-display text-lg font-light leading-snug text-midnight/85 sm:text-xl">
                    Every star up there was already there —
                    <br />
                    but I never looked up until you.
                  </p>
                  <p className="mt-6 font-hand text-lg text-rosewood">&mdash; Mudasir</p>
                </PaperCard>
              </motion.div>
            </div>
          )}

          {/* the knife — it IS the cursor (lives in the cut frame) */}
          {showKnife && !isCut && (
            <motion.div
              className="pointer-events-none absolute left-0 top-0 z-30"
              style={{ x: sx, y: sy, rotate: rot, transformOrigin: '0px 0px' }}
            >
              <KnifeArt />
            </motion.div>
          )}
        </div>

        {/* the nudge beneath the cake */}
        {!isCut && (
          <p className="z-20 mb-10 font-hand text-xl text-blush">{note}</p>
        )}
      </div>
    </PageTransition>
  )
}

/** A simple, elegant hand-drawn blade with a rosewood handle; tip at (16,106). */
function KnifeArt() {
  return (
    <svg
      width={116}
      height={116}
      viewBox="0 0 120 120"
      className="block overflow-visible"
      style={{ transform: 'translate(-16px, -106px)' }}
    >
      <defs>
        <linearGradient id="blade" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#F3E7D8" />
          <stop offset="100%" stopColor="#FFF4D6" />
        </linearGradient>
      </defs>
      {/* blade */}
      <path
        d="M16 106 L80 42 C 86 36 92 40 90 48 L30 106 C 26 110 18 110 16 106 Z"
        fill="url(#blade)"
        stroke="#6E1F35"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* spine highlight */}
      <path d="M26 100 L82 44" stroke="#FFF4D6" strokeWidth="1.4" strokeLinecap="round" opacity="0.9" />
      {/* handle */}
      <path
        d="M84 40 L104 20 Q113 12 117 18 Q121 25 112 32 L92 50 Z"
        fill="#6E1F35"
        stroke="#4d1526"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}
