import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import PageTransition from '../components/PageTransition'
import PaperCard from '../components/PaperCard'
import WashiTape from '../components/WashiTape'
import Doodle from '../components/Doodle'
import DoodleArrowCTA from '../components/DoodleArrowCTA'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

/**
 * Page 4 — The Hidden Moon.
 *
 * A quiet cloudy night. The moon is rendered behind the clouds at opacity 0.04,
 * off-center (62% / 34%). She zooms — pinch on mobile, ctrl+scroll / trackpad
 * pinch / a hand-drawn + button on desktop — and as `zoom` passes 1.6 the clouds
 * thin and part while the moon rises and glows. At 2.2 it's found: it speaks,
 * handwritten, and the way forward unlocks. Once found, it stays found.
 */

const FOUND_KEY = 'hasFoundMoon'
const MOON_X = 62 // % left
const MOON_Y = 34 // % top
const FOUND_AT = 2.2
const REVEAL_START = 1.5
const PART_START = 1.6

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

type Blob = {
  left: number
  top: number
  w: number
  h: number
  dir: -1 | 1
  dur: number
  alpha: number
  rgb: string
}

// 3 depth layers of soft blobs. Near layers drift/part more (parallax).
const VELVET = '28,18,51'
const MIDNIGHT = '11,10,31'
const CLOUDS: { part: number; blobs: Blob[] }[] = [
  {
    part: 4, // far
    blobs: [
      { left: 40, top: 55, w: 82, h: 46, dir: -1, dur: 55, alpha: 0.5, rgb: MIDNIGHT },
      { left: 72, top: 12, w: 60, h: 40, dir: 1, dur: 60, alpha: 0.45, rgb: VELVET },
      { left: 6, top: 70, w: 72, h: 42, dir: -1, dur: 50, alpha: 0.4, rgb: MIDNIGHT },
    ],
  },
  {
    part: 8, // mid — one blob sits right over the moon
    blobs: [
      { left: 60, top: 32, w: 56, h: 34, dir: 1, dur: 38, alpha: 0.72, rgb: VELVET },
      { left: 24, top: 16, w: 50, h: 30, dir: -1, dur: 42, alpha: 0.62, rgb: MIDNIGHT },
      { left: 82, top: 62, w: 56, h: 36, dir: 1, dur: 36, alpha: 0.6, rgb: VELVET },
    ],
  },
  {
    part: 13, // near
    blobs: [
      { left: 50, top: 22, w: 70, h: 40, dir: 1, dur: 26, alpha: 0.82, rgb: VELVET },
      { left: 12, top: 46, w: 60, h: 36, dir: -1, dur: 30, alpha: 0.78, rgb: VELVET },
    ],
  },
]

export default function Sky() {
  const reduced = usePrefersReducedMotion()
  const skyRef = useRef<HTMLDivElement>(null)

  const [zoom, setZoom] = useState(1)
  const [origin, setOrigin] = useState({ x: MOON_X, y: MOON_Y })
  const [hasFound, setHasFound] = useState(
    () => typeof window !== 'undefined' && sessionStorage.getItem(FOUND_KEY) === '1',
  )
  const [showHint, setShowHint] = useState(false)

  const zoomRef = useRef(zoom)
  const interacted = useRef(false)
  const pinch = useRef<{ startDist: number; startZoom: number } | null>(null)

  useEffect(() => {
    zoomRef.current = zoom
  }, [zoom])

  const markInteracted = () => {
    interacted.current = true
  }

  // Cross the threshold → found forever.
  useEffect(() => {
    if (zoom >= FOUND_AT && !hasFound) {
      setHasFound(true)
      try {
        sessionStorage.setItem(FOUND_KEY, '1')
      } catch {
        /* private mode — no-op */
      }
    }
  }, [zoom, hasFound])

  // Native listeners (passive:false) so we can preventDefault the browser zoom.
  useEffect(() => {
    const el = skyRef.current
    if (!el) return

    const rectPct = (clientX: number, clientY: number) => {
      const r = el.getBoundingClientRect()
      return {
        x: ((clientX - r.left) / r.width) * 100,
        y: ((clientY - r.top) / r.height) * 100,
      }
    }

    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return // only ctrl+scroll / trackpad pinch
      e.preventDefault()
      setOrigin(rectPct(e.clientX, e.clientY))
      setZoom((z) => clamp(z - e.deltaY * 0.01, 1, 3))
      markInteracted()
    }

    const dist = (a: Touch, b: Touch) =>
      Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        pinch.current = {
          startDist: dist(e.touches[0], e.touches[1]),
          startZoom: zoomRef.current,
        }
        markInteracted()
      }
    }
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinch.current) {
        e.preventDefault()
        const ratio = dist(e.touches[0], e.touches[1]) / pinch.current.startDist
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2
        setOrigin(rectPct(midX, midY))
        setZoom(clamp(pinch.current.startZoom * ratio, 1, 3))
      }
    }
    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) pinch.current = null
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('touchstart', onTouchStart, { passive: false })
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    el.addEventListener('touchend', onTouchEnd)
    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      el.removeEventListener('touchend', onTouchEnd)
    }
  }, [])

  // Fallback hint: reduced-motion always, otherwise after 45s of no interaction.
  useEffect(() => {
    if (reduced) {
      setShowHint(true)
      return
    }
    const t = window.setTimeout(() => {
      if (!interacted.current) setShowHint(true)
    }, 45000)
    return () => window.clearTimeout(t)
  }, [reduced])

  const zoomBy = (delta: number) => {
    setOrigin({ x: MOON_X, y: MOON_Y }) // button zooms toward the moon
    setZoom((z) => clamp(z + delta, 1, 3))
    markInteracted()
  }

  // ---- derived visuals -------------------------------------------------
  const revealT = hasFound ? 1 : clamp((zoom - REVEAL_START) / (FOUND_AT - REVEAL_START), 0, 1)
  const partT = clamp((zoom - PART_START) / (2.5 - PART_START), 0, 1)
  const cloudFactor = lerp(1, 0.25, partT)
  const moonOpacity = hasFound ? 1 : lerp(0.04, 1, revealT)
  const glowStrength = hasFound ? Math.max(0.4, clamp((zoom - 1) / 1.2, 0, 1)) : revealT
  const glowBlur = lerp(4, 46, glowStrength)
  const glow = `drop-shadow(0 0 ${glowBlur}px rgba(255,244,214,${(0.5 * glowStrength + 0.2).toFixed(
    2,
  )})) drop-shadow(0 0 ${(glowBlur * 2).toFixed(0)}px rgba(255,244,214,${(0.25 * glowStrength).toFixed(2)}))`
  const textVisible = hasFound && zoom >= 1.9

  return (
    <PageTransition>
      <div
        ref={skyRef}
        className="relative h-[100svh] w-full touch-none overflow-hidden"
      >
        {/* The zoomable sky: clouds + moon scale together toward the focal point. */}
        <div
          className="absolute inset-0"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: `${origin.x}% ${origin.y}%`,
            transition: 'transform 140ms ease-out',
            willChange: 'transform',
          }}
        >
          {/* Clouds */}
          {CLOUDS.map((layer, li) =>
            layer.blobs.map((b, bi) => (
              <div
                key={`${li}-${bi}`}
                className="pointer-events-none absolute"
                style={{
                  left: `${b.left}%`,
                  top: `${b.top}%`,
                  opacity: b.alpha * cloudFactor,
                  transform: `translate(-50%,-50%) translateX(${b.dir * layer.part * partT}vw)`,
                  transition: 'opacity 200ms ease-out, transform 200ms ease-out',
                }}
              >
                <div
                  className="cloud-blob rounded-full"
                  style={{
                    width: `${b.w}vw`,
                    height: `${b.h}vh`,
                    background: `radial-gradient(ellipse at center, rgba(${b.rgb},0.95) 0%, rgba(${b.rgb},0) 70%)`,
                    filter: 'blur(34px)',
                    animation: reduced
                      ? undefined
                      : `cloudDrift ${b.dur}s ease-in-out ${-(li * 4 + bi * 3)}s infinite alternate`,
                  }}
                />
              </div>
            )),
          )}

          {/* The moon */}
          <div
            className="absolute"
            style={{ left: `${MOON_X}%`, top: `${MOON_Y}%`, transform: 'translate(-50%,-50%)' }}
          >
            <div
              className="relative rounded-full"
              style={{
                width: '14vmin',
                height: '14vmin',
                opacity: moonOpacity,
                filter: glow,
                transition: 'opacity 200ms ease-out, filter 200ms ease-out',
              }}
            >
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle at 38% 34%, #FFF7E0 0%, #FFF4D6 46%, #EBD9C2 100%)',
                }}
              />
              {/* the barest face — two dot eyes and a small curve */}
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
                <circle cx="40" cy="46" r="3.2" fill="#6E1F35" opacity="0.55" />
                <circle cx="60" cy="46" r="3.2" fill="#6E1F35" opacity="0.55" />
                <path
                  d="M41 60 Q50 67 59 60"
                  fill="none"
                  stroke="#6E1F35"
                  strokeOpacity="0.5"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* What it says — counter-scaled so it stays readable at any zoom. */}
            <div
              className="absolute left-1/2 top-full w-[62vmin] max-w-[80vw] text-center"
              style={{
                transform: `translateX(-50%) scale(${1 / zoom})`,
                transformOrigin: 'center top',
                opacity: textVisible ? 1 : 0,
                transition: 'opacity 400ms ease-out',
                pointerEvents: 'none',
              }}
            >
              <motion.p
                className="mt-3 font-hand text-2xl text-starlight"
                initial={{ clipPath: 'inset(0 100% 0 0)' }}
                animate={{
                  clipPath: hasFound || reduced ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)',
                }}
                transition={{ duration: reduced ? 0.001 : 1.2, ease: 'easeInOut' }}
              >
                what are you doing here?
              </motion.p>
              <motion.p
                className="mt-1 font-hand text-lg text-blush/90"
                initial={{ opacity: 0 }}
                animate={{ opacity: hasFound ? 1 : 0 }}
                transition={{ delay: reduced ? 0 : 1.2, duration: reduced ? 0.001 : 0.8 }}
              >
                …i was hoping you'd find me.
              </motion.p>
            </div>
          </div>
        </div>

        {/* ---- fixed overlays (not scaled) ---- */}

        {/* the only hint, understated, taped in the corner */}
        <div className="absolute left-4 top-4 z-40 sm:left-6 sm:top-6">
          <PaperCard rotate={-3} className="w-52 px-4 py-3">
            <WashiTape corner="top" variant="blush" className="h-5 w-16" />
            <p className="font-hand text-lg leading-tight text-rosewood">
              look closer. it's in there somewhere.
            </p>
            <p className="mt-1 font-hand text-base leading-tight text-rosewood/70">
              (pinch to zoom. i mean it.)
            </p>
          </PaperCard>
        </div>

        {/* zoom control — hand-drawn +, always reachable */}
        <div className="absolute bottom-24 right-5 z-40 flex flex-col items-center gap-3 sm:bottom-8">
          <button
            type="button"
            onClick={() => zoomBy(0.5)}
            aria-label="Zoom in"
            className="grid h-14 w-14 place-items-center rounded-full bg-velvet/70 ring-1 ring-blush/30 backdrop-blur-sm transition-colors hover:bg-velvet focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blush"
          >
            <svg viewBox="0 0 40 40" className="h-7 w-7 text-blush">
              <path
                d="M20 8 C 20.5 18, 19.5 24, 20 32"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M8 20 C 18 20.5, 24 19.5, 32 20"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => zoomBy(-0.5)}
            aria-label="Zoom out"
            className="grid h-9 w-9 place-items-center rounded-full bg-velvet/50 ring-1 ring-blush/20 backdrop-blur-sm transition-colors hover:bg-velvet/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blush"
          >
            <svg viewBox="0 0 40 40" className="h-5 w-5 text-blush/80">
              <path
                d="M8 20 C 18 20.5, 24 19.5, 32 20"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </button>
        </div>

        {/* 45s / reduced-motion fallback — points at where the moon hides */}
        {showHint && !hasFound && (
          <motion.div
            className="pointer-events-none absolute z-40"
            style={{ left: '40%', top: '17%' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2 }}
          >
            <p className="mb-1 font-hand text-lg text-blush">psst — here.</p>
            <span style={{ transform: 'rotate(38deg)' }} className="inline-block">
              <Doodle name="arrow" color="blush" className="h-8 w-16" onView={false} />
            </span>
          </motion.div>
        )}

        {/* the way forward — locked until she finds it */}
        <div className="absolute inset-x-0 bottom-8 z-40 flex justify-center">
          {hasFound ? (
            <DoodleArrowCTA to="/letter" label="i wrote you something" />
          ) : (
            <DoodleArrowCTA to="/letter" label="not yet. keep looking." disabled />
          )}
        </div>
      </div>
    </PageTransition>
  )
}
