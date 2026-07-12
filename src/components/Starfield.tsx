import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { useSky } from '../sky/SkyContext'

/**
 * The one continuous, persistent night.
 *
 * Mounts once at the app root, fixed behind everything, and never unmounts
 * on route change. The paper pages change; this sky does not. That permanence
 * is the entire point of the design — so this component must live OUTSIDE the
 * route/AnimatePresence tree.
 *
 * Canvas-based: ~150 stars across 3 depth layers, slow staggered twinkle,
 * slight parallax on scroll, and one shooting star roughly every 40s.
 * Under prefers-reduced-motion it renders a still sky — no twinkle, no
 * shooting star.
 */

type Star = {
  x: number // normalized 0..1
  y: number // normalized 0..1
  r: number // radius in px (pre-DPR)
  baseOpacity: number
  twinklePhase: number
  twinkleSpeed: number
  layer: number // 0 (far) .. 2 (near)
}

type ShootingStar = {
  x: number
  y: number
  vx: number
  vy: number
  life: number // 0..1 remaining
  len: number
}

const STAR_COUNT = 150
const LAYERS = 3
// How much each depth layer shifts with scroll — near layers move more.
const PARALLAX = [0.015, 0.04, 0.08]
const STARLIGHT = { r: 255, g: 244, b: 214 } // #FFF4D6

function makeStars(): Star[] {
  const stars: Star[] = []
  for (let i = 0; i < STAR_COUNT; i++) {
    const layer = i % LAYERS
    stars.push({
      x: Math.random(),
      y: Math.random(),
      // Near layers are a touch bigger and brighter.
      r: 0.5 + layer * 0.35 + Math.random() * 0.7,
      baseOpacity: 0.35 + layer * 0.12 + Math.random() * 0.3,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.4 + Math.random() * 0.9,
      layer,
    })
  }
  return stars
}

export default function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const prefersReduced = usePrefersReducedMotion()
  const { finale } = useSky()
  const finaleRef = useRef(finale)
  useEffect(() => {
    finaleRef.current = finale
  }, [finale])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const stars = makeStars()
    let shooting: ShootingStar | null = null
    let bright = 1 // eases toward a brighter sky during the finale
    let width = 0
    let height = 0
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let scrollY = window.scrollY

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = width + 'px'
      canvas.style.height = height + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const onScroll = () => {
      scrollY = window.scrollY
      if (prefersReduced) draw(0) // keep parallax responsive even when still
    }

    const drawStar = (s: Star, opacity: number) => {
      // Parallax: layers drift up slightly as the page scrolls down.
      const px = s.x * width
      const py = s.y * height - scrollY * PARALLAX[s.layer]
      // Wrap vertically so scrolling never empties the sky.
      const wy = ((py % height) + height) % height
      ctx.globalAlpha = Math.max(0, Math.min(1, opacity))
      ctx.beginPath()
      ctx.arc(px, wy, s.r, 0, Math.PI * 2)
      ctx.fill()
    }

    const maybeSpawnShootingStar = () => {
      if (shooting) return
      // ~ every 40s (1/2400 per frame at 60fps); much more often in the finale.
      const rate = finaleRef.current ? 1 / 700 : 1 / 2400
      if (Math.random() < rate) {
        const fromLeft = Math.random() > 0.5
        const angle = (Math.random() * 0.5 + 0.15) * Math.PI // downward-ish
        const speed = 9 + Math.random() * 5
        shooting = {
          x: fromLeft ? -0.05 * width : 1.05 * width,
          y: Math.random() * height * 0.4,
          vx: (fromLeft ? 1 : -1) * Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          len: 80 + Math.random() * 60,
        }
      }
    }

    const drawShootingStar = () => {
      if (!shooting) return
      shooting.x += shooting.vx
      shooting.y += shooting.vy
      shooting.life -= 0.012
      if (
        shooting.life <= 0 ||
        shooting.x < -0.1 * width ||
        shooting.x > 1.1 * width ||
        shooting.y > 1.1 * height
      ) {
        shooting = null
        return
      }
      const tailX = shooting.x - shooting.vx * (shooting.len / 10)
      const tailY = shooting.y - shooting.vy * (shooting.len / 10)
      const grad = ctx.createLinearGradient(shooting.x, shooting.y, tailX, tailY)
      const a = shooting.life
      grad.addColorStop(0, `rgba(${STARLIGHT.r},${STARLIGHT.g},${STARLIGHT.b},${a})`)
      grad.addColorStop(1, `rgba(${STARLIGHT.r},${STARLIGHT.g},${STARLIGHT.b},0)`)
      ctx.globalAlpha = 1
      ctx.strokeStyle = grad
      ctx.lineWidth = 1.6
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(shooting.x, shooting.y)
      ctx.lineTo(tailX, tailY)
      ctx.stroke()
    }

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = `rgb(${STARLIGHT.r},${STARLIGHT.g},${STARLIGHT.b})`
      // Ease the whole sky brighter when the cake becomes the sky.
      bright += ((finaleRef.current ? 1.7 : 1) - bright) * 0.02
      const time = t / 1000
      for (const s of stars) {
        const twinkle = prefersReduced
          ? 0
          : Math.sin(time * s.twinkleSpeed + s.twinklePhase) * 0.28
        drawStar(s, (s.baseOpacity + twinkle) * bright)
      }
      ctx.globalAlpha = 1
    }

    let raf = 0
    const loop = (t: number) => {
      draw(t)
      maybeSpawnShootingStar()
      drawShootingStar()
      raf = requestAnimationFrame(loop)
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', onScroll, { passive: true })

    if (prefersReduced) {
      draw(0) // one still frame
    } else {
      raf = requestAnimationFrame(loop)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll)
    }
  }, [prefersReduced])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  )
}
