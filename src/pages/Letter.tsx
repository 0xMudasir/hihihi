import { motion } from 'framer-motion'
import PageTransition from '../components/PageTransition'
import PaperCard from '../components/PaperCard'
import Polaroid from '../components/Polaroid'
import DoodleArrowCTA from '../components/DoodleArrowCTA'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

/**
 * Page 5 — The Letter.
 * A full-viewport parchment sheet with faint ruled lines. her-4 taped in the
 * top-right corner. The text reveals paragraph by paragraph as she scrolls,
 * like it's being written.
 *
 * NOTE: this is a draft in the requested voice — bad-at-saying-it, no clichés.
 * [FILL: ...] and [MY NAME] are hard markers for you to write yourself.
 */

const PARAGRAPHS = [
  'I’ve started this letter about six times. I’m better with my hands than my words — which is probably why you’re reading a website instead of hearing me say this out loud.',
  'I keep coming back to one small thing — the day I knelt down outside the Centaurus to tie your laces. It wasn’t a big moment to anyone walking past, and I’ve thought about it more than almost anything since. I don’t think you noticed. I did. I always do.',
  'You rearranged something in me without asking. I used to think quiet was the same as empty. You showed me it isn’t — that a room can be full just because you’re in it, humming, being impossible and kind in the same breath.',
  'I couldn’t find a gift that felt like enough. So I built you a sky. It’s the same one that’s always been up there — I just never looked up until you.',
]

// Faint ruled-paper lines behind the body text (blush at 8%).
const RULED =
  'repeating-linear-gradient(to bottom, rgba(232,169,184,0.08) 0, rgba(232,169,184,0.08) 1px, transparent 1px, transparent 30px)'

export default function Letter() {
  const reduced = usePrefersReducedMotion()

  return (
    <PageTransition>
      <div className="flex min-h-screen justify-center px-4 py-12 sm:py-16">
        <PaperCard className="relative w-full max-w-2xl px-6 pb-16 pt-12 sm:px-14">
          {/* body */}
          <div
            className="relative mx-auto max-w-[60ch]"
            style={{ backgroundImage: RULED, backgroundPosition: '0 6px' }}
          >
            {/* her-4, taped and pinned to the letter — text wraps around it */}
            <div className="float-right -mt-2 mb-3 ml-5 w-28 sm:w-32">
              <Polaroid
                src="/images/her-4.jpg"
                alt="you"
                rotate={7}
                ratio={0.82}
                className="w-28 sm:w-32"
                tape={{ corner: 'top', variant: 'rosewood' }}
              />
            </div>

            {PARAGRAPHS.map((p, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: reduced ? 0 : 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: reduced ? 0.001 : 0.7, ease: 'easeOut' }}
                className="mb-7 font-body text-base leading-[1.8] text-midnight/85"
              >
                {p}
              </motion.p>
            ))}

            {/* sign-off, handwritten and larger */}
            <motion.div
              initial={{ opacity: 0, y: reduced ? 0 : 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: reduced ? 0.001 : 0.7, ease: 'easeOut' }}
              className="clear-both mt-12"
            >
              <p className="font-hand text-xl leading-tight text-rosewood">
                with everything i&rsquo;m bad at saying,
              </p>
              <p className="mt-1 font-hand text-2xl leading-tight text-rosewood">
                &mdash; Mudasir
              </p>
            </motion.div>
          </div>
        </PaperCard>
      </div>

      <div className="relative z-10 flex justify-center pb-14">
        <DoodleArrowCTA to="/wish" label="make a wish" />
      </div>
    </PageTransition>
  )
}
