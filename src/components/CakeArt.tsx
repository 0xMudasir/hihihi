import { DOODLES } from './Doodle'

/**
 * The cake — hand-drawn, layered, warm. Two tiers (parchment + blush), rosewood
 * frosting drips, piped starlight stars, lit candles on a wobbly parchment
 * plate. Rendered once for the whole cake and again (twice, clipped) for the
 * two halves that fall away. `lit` blows the candles out.
 */

const STAR = DOODLES.star.paths[0]
const CANDLES = [
  { cx: 126, fill: '#F3E7D8' },
  { cx: 150, fill: '#E8A9B8' },
  { cx: 174, fill: '#F3E7D8' },
]
// small piped stars scattered on the frosting
const PIPED = [
  { x: 108, y: 184 },
  { x: 150, y: 194 },
  { x: 192, y: 184 },
  { x: 128, y: 128 },
  { x: 172, y: 128 },
]

export default function CakeArt({ lit = true }: { lit?: boolean }) {
  const flame = (cx: number) => (
    <g
      key={`f${cx}`}
      style={{
        opacity: lit ? 1 : 0,
        transition: 'opacity 350ms ease-out',
        filter: lit ? 'drop-shadow(0 0 6px rgba(255,244,214,0.8))' : 'none',
      }}
    >
      <path
        d={`M${cx} 40 C ${cx + 7} 50, ${cx + 6} 61, ${cx} 67 C ${cx - 6} 61, ${cx - 7} 50, ${cx} 40 Z`}
        fill="url(#cakeFlame)"
      />
      <path
        d={`M${cx} 50 C ${cx + 3.5} 56, ${cx + 3} 63, ${cx} 67 C ${cx - 3} 63, ${cx - 3.5} 56, ${cx} 50 Z`}
        fill="#FFF4D6"
      />
    </g>
  )

  return (
    <svg viewBox="0 0 300 300" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id="tierBottom" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F7EEE1" />
          <stop offset="100%" stopColor="#EAD9C2" />
        </linearGradient>
        <linearGradient id="tierTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EEB7C4" />
          <stop offset="100%" stopColor="#E8A9B8" />
        </linearGradient>
        <linearGradient id="cakeFlame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF4D6" />
          <stop offset="60%" stopColor="#F3E7D8" />
          <stop offset="100%" stopColor="#E8A9B8" />
        </linearGradient>
      </defs>

      {/* plate */}
      <path
        d="M40 220 C 40 210, 110 205, 150 205 C 195 205, 262 211, 262 221 C 262 231, 195 238, 150 238 C 108 238, 40 232, 40 220 Z"
        fill="#F3E7D8"
        stroke="#6E1F35"
        strokeWidth="2"
      />

      {/* bottom tier */}
      <path
        d="M62 212 L62 158 Q62 150 72 150 L228 150 Q238 150 238 158 L238 212 Q238 216 230 216 L70 216 Q62 216 62 212 Z"
        fill="url(#tierBottom)"
        stroke="#6E1F35"
        strokeWidth="2"
      />
      {/* bottom-tier frosting drips */}
      <path
        d="M62 150 C 70 170, 86 170, 94 152 C 104 172, 120 172, 130 153 C 140 172, 156 172, 166 153 C 176 172, 192 172, 202 152 C 212 170, 230 168, 238 150 Z"
        fill="#6E1F35"
      />

      {/* top tier */}
      <path
        d="M98 150 L98 108 Q98 100 108 100 L192 100 Q202 100 202 108 L202 150 Z"
        fill="url(#tierTop)"
        stroke="#6E1F35"
        strokeWidth="2"
      />
      {/* top-tier frosting drips */}
      <path
        d="M98 100 C 104 116, 118 116, 126 102 C 134 118, 150 118, 158 103 C 166 118, 182 118, 190 102 C 196 114, 200 112, 202 100 Z"
        fill="#6E1F35"
      />

      {/* piped starlight stars */}
      {PIPED.map((s, i) => (
        <path
          key={i}
          d={STAR}
          transform={`translate(${s.x - 5} ${s.y - 5}) scale(0.1)`}
          fill="#FFF4D6"
          opacity="0.9"
        />
      ))}

      {/* candles */}
      {CANDLES.map((c) => (
        <g key={c.cx}>
          <rect x={c.cx - 4} y={64} width={8} height={38} rx={2.5} fill={c.fill} stroke="#6E1F35" strokeWidth="1.4" />
          <path d={`M${c.cx} 64 L${c.cx} 57`} stroke="#3a2418" strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
      {/* flames on top so their glow reads */}
      {CANDLES.map((c) => flame(c.cx))}
    </svg>
  )
}
