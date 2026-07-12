/**
 * Geometry for the cake cut (page 7). All coordinates are stage-local pixels.
 */

export type Pt = { x: number; y: number }
export type Rect = { x: number; y: number; w: number; h: number }

const inRect = (p: Pt, r: Rect) =>
  p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h

/** The point in `pts` farthest from `a` — gives a stable cut direction. */
export function farthestFrom(a: Pt, pts: Pt[]): Pt {
  let best = a
  let bd = -1
  for (const p of pts) {
    const d = (p.x - a.x) ** 2 + (p.y - a.y) ** 2
    if (d > bd) {
      bd = d
      best = p
    }
  }
  return best
}

/**
 * A cut is valid if the swipe actually crosses the cake and spans at least 60%
 * of the cake's width or height. Deliberately generous — a cut that almost
 * works and doesn't is a small heartbreak.
 */
export function evaluateCut(pts: Pt[], cake: Rect): { valid: boolean; a: Pt; b: Pt } {
  const a = pts[0]
  const b = farthestFrom(a, pts)
  if (pts.length < 3) return { valid: false, a, b }

  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  let crosses = false
  for (const p of pts) {
    minX = Math.min(minX, p.x)
    maxX = Math.max(maxX, p.x)
    minY = Math.min(minY, p.y)
    maxY = Math.max(maxY, p.y)
    if (inRect(p, cake)) crosses = true
  }
  const spanX = maxX - minX
  const spanY = maxY - minY
  const longEnough = spanX >= 0.6 * cake.w || spanY >= 0.6 * cake.h
  return { valid: crosses && longEnough, a, b }
}

/**
 * Two big rectangles that tile the stage, split along the line through A→B.
 * Each becomes a clip-path so the cake can be rendered twice and fall apart
 * along the exact line she drew. `perp` is the unit normal the halves separate
 * along.
 */
export function halfPolygons(a: Pt, b: Pt): {
  pos: Pt[]
  neg: Pt[]
  perp: Pt
} {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const px = -uy // unit perpendicular
  const py = ux
  const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
  const L = 3000
  const p1 = { x: m.x - ux * L, y: m.y - uy * L }
  const p2 = { x: m.x + ux * L, y: m.y + uy * L }
  return {
    pos: [p1, p2, { x: p2.x + px * L, y: p2.y + py * L }, { x: p1.x + px * L, y: p1.y + py * L }],
    neg: [p1, p2, { x: p2.x - px * L, y: p2.y - py * L }, { x: p1.x - px * L, y: p1.y - py * L }],
    perp: { x: px, y: py },
  }
}

export const toClipPath = (pts: Pt[]) =>
  `polygon(${pts.map((p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(', ')})`
