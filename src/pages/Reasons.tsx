import { motion } from 'framer-motion'
import PageTransition from '../components/PageTransition'
import Polaroid from '../components/Polaroid'
import Doodle from '../components/Doodle'
import DoodleArrowCTA from '../components/DoodleArrowCTA'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

/**
 * Page 3 — Reasons.
 * Hand-numbered reasons on torn paper strips, revealed one at a time on scroll,
 * with her-3 tilted on the right and little stars scattered between.
 *
 * NOTE: these 5 reasons are drafts written in-voice — small and specific, no
 * invented names/dates. Swap any that aren't true for her.
 */

const REASONS = [
  'the exact face you make right before you laugh at your own joke',
  'how you go quiet at the best part of a song',
  'that you always notice the moon first — and make me look up',
  'the way you talk back to the TV like it can hear you',
  'how a plain Tuesday turns into something, just because you’re in it',
]

// Slight per-strip tilt + a torn top/bottom edge for the notebook-scrap feel.
const TILTS = [-2.5, 1.8, -1.5, 2.4, -2]
const TORN =
  'polygon(0% 7%, 5% 0%, 32% 5%, 61% 0%, 87% 4%, 100% 0%, 100% 93%, 72% 100%, 43% 95%, 13% 100%, 0% 94%)'

function ReasonStrip({ n, text, tilt }: { n: number; text: string; tilt: number }) {
  const reduced = usePrefersReducedMotion()
  return (
    <motion.div
      initial={{ opacity: 0, y: reduced ? 0 : 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: reduced ? 0.001 : 0.55, ease: 'easeOut' }}
      style={{ transform: `rotate(${tilt}deg)`, filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.45))' }}
      className="relative"
    >
      <div
        className="flex items-center gap-4 bg-parchment px-5 py-4"
        style={{ clipPath: TORN }}
      >
        <span className="shrink-0 font-hand text-2xl leading-none text-rosewood">
          {n}.
        </span>
        <p className="font-body text-base leading-snug text-midnight/85">{text}</p>
      </div>
    </motion.div>
  )
}

export default function Reasons() {
  const reduced = usePrefersReducedMotion()

  return (
    <PageTransition>
      <div className="mx-auto min-h-screen max-w-4xl px-5 py-16">
        <motion.h1
          initial={{ opacity: 0, y: reduced ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0.001 : 0.8, ease: 'easeOut' }}
          className="text-center font-display text-xl font-light italic tracking-wide text-parchment sm:text-2xl"
        >
          Reasons, in no particular order.
        </motion.h1>

        <div className="mt-12 flex flex-col gap-12 md:flex-row md:items-start md:gap-14">
          {/* Photo — her-3. First on mobile, right column on desktop. */}
          <div className="order-first flex justify-center md:order-last md:w-2/5 md:justify-end md:pt-6">
            <div className="md:sticky md:top-24">
              <Polaroid
                src="/images/her-3.jpg"
                alt="you"
                caption="you, mostly"
                rotate={4}
                ratio={0.82}
                className="w-52"
                tape={{ corner: 'top-left', variant: 'blush' }}
              />
            </div>
          </div>

          {/* The reasons */}
          <ol className="order-last flex-1 list-none space-y-7 md:order-first md:w-3/5">
            {REASONS.map((text, i) => (
              <li key={i}>
                <ReasonStrip n={i + 1} text={text} tilt={TILTS[i]} />
                {/* a small star scattered between strips */}
                {i < REASONS.length - 1 && (
                  <div
                    className={`mt-3 flex ${
                      i % 2 === 0 ? 'justify-end pr-8' : 'justify-start pl-10'
                    }`}
                  >
                    <Doodle
                      name="star"
                      color={i % 2 === 0 ? 'blush' : 'rosewood'}
                      strokeWidth={3}
                      className="h-5 w-5 opacity-70"
                    />
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-16 flex justify-center">
          <DoodleArrowCTA to="/sky" label="now, look up" />
        </div>
      </div>
    </PageTransition>
  )
}
