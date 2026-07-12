import { motion } from 'framer-motion'
import PageTransition from '../components/PageTransition'
import PaperCard from '../components/PaperCard'
import WashiTape from '../components/WashiTape'
import Doodle from '../components/Doodle'
import DoodleArrowCTA from '../components/DoodleArrowCTA'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

/**
 * Page 1 — The Arrival.
 * Full-bleed night, stars already twinkling. One tilted, taped card fades in.
 * The silence is intentional: no content for the first ~600ms.
 */
export default function Arrival() {
  const reduced = usePrefersReducedMotion()
  // Delay/duration helpers — reduced motion collapses the timeline.
  const d = (v: number) => (reduced ? 0 : v)
  const dur = (v: number) => (reduced ? 0.001 : v)

  const line = (delay: number) => ({
    initial: { opacity: 0, y: reduced ? 0 : 8 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: d(delay), duration: dur(0.8), ease: 'easeOut' as const },
  })

  return (
    <PageTransition>
      <div className="flex min-h-screen flex-col items-center justify-center gap-12 px-6 py-16">
        <motion.div
          initial={{ opacity: 0, scale: reduced ? 1 : 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: d(0.6), duration: dur(0.9), ease: 'easeOut' }}
        >
          <PaperCard rotate={-2} className="w-[min(90vw,420px)] px-8 py-11 text-center">
            <WashiTape corner="top-left" variant="blush" />
            <WashiTape corner="bottom-right" variant="rosewood" />

            <motion.p
              {...line(1.6)}
              className="font-display text-lg font-light italic leading-snug tracking-wide text-rosewood sm:text-xl"
            >
              I looked for the right words for a long time.
            </motion.p>
            <motion.p
              {...line(2.5)}
              className="mt-4 font-display text-lg font-light italic leading-snug tracking-wide text-rosewood sm:text-xl"
            >
              Then I decided to build them instead.
            </motion.p>

            <motion.p
              {...line(3.4)}
              className="mt-7 font-hand text-xl text-rosewood/90"
            >
              happy birthday, my love
            </motion.p>

            <motion.div
              {...line(4.0)}
              className="mt-4 flex justify-center"
            >
              <Doodle
                name="heart"
                color="rosewood"
                className="h-10 w-10"
                onView={false}
                delay={d(4.2)}
                duration={dur(0.7)}
              />
            </motion.div>
          </PaperCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: d(4.9), duration: dur(0.8) }}
        >
          <DoodleArrowCTA to="/us" label="come with me" />
        </motion.div>
      </div>
    </PageTransition>
  )
}
