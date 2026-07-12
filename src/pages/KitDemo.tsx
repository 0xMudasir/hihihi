import PageTransition from '../components/PageTransition'
import PaperCard from '../components/PaperCard'
import WashiTape from '../components/WashiTape'
import Polaroid from '../components/Polaroid'
import Doodle from '../components/Doodle'
import type { DoodleName } from '../components/Doodle'
import DoodleArrowCTA from '../components/DoodleArrowCTA'
import ProgressStars from '../components/ProgressStars'

/**
 * Dev-only showcase of the scrapbook kit (Phase 2). Not part of the journey;
 * only mounted under import.meta.env.DEV.
 */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-6 font-hand text-xl text-blush">{children}</h2>
  )
}

const DOODLE_NAMES: DoodleName[] = [
  'heart',
  'arrow',
  'star',
  'squiggle',
  'underline',
  'circleFrame',
]

export default function KitDemo() {
  return (
    <PageTransition>
      <ProgressStars current={2} />
      <div className="mx-auto max-w-3xl px-6 py-16">
        <header className="mb-16 text-center">
          <h1 className="font-display text-2xl font-light tracking-wide text-parchment">
            The Scrapbook Kit
          </h1>
          <p className="mt-1 font-hand text-lg text-blush/70">
            phase 2 — the pieces everything else is built from
          </p>
        </header>

        {/* PaperCard */}
        <section className="mb-20">
          <SectionLabel>PaperCard — parchment, random tilt, taped</SectionLabel>
          <div className="flex flex-wrap items-start justify-center gap-10">
            <PaperCard className="w-72 p-6">
              <WashiTape corner="top-left" variant="blush" />
              <WashiTape corner="bottom-right" variant="rosewood" />
              <p className="font-display text-xl italic leading-snug text-rosewood">
                I looked for the right words for a long time.
              </p>
              <p className="mt-3 font-body text-base text-midnight/80">
                Then I decided to build them instead.
              </p>
            </PaperCard>

            <PaperCard className="w-56 p-5" rotate={2.5}>
              <p className="font-body text-base text-midnight/80">
                A card with a fixed 2.5° tilt and its own irregular corners.
              </p>
            </PaperCard>
          </div>
        </section>

        {/* WashiTape */}
        <section className="mb-20">
          <SectionLabel>WashiTape — two variants, any corner</SectionLabel>
          <div className="flex flex-wrap justify-center gap-16">
            <div className="relative h-24 w-40 rounded bg-parchment/20 ring-1 ring-blush/20">
              <WashiTape corner="top" variant="blush" className="h-6 w-24" />
              <span className="absolute inset-x-0 bottom-2 text-center font-hand text-blush/60">
                blush · 60%
              </span>
            </div>
            <div className="relative h-24 w-40 rounded bg-parchment/20 ring-1 ring-blush/20">
              <WashiTape corner="top" variant="rosewood" className="h-6 w-24" />
              <span className="absolute inset-x-0 bottom-2 text-center font-hand text-blush/60">
                rosewood · 40%
              </span>
            </div>
          </div>
        </section>

        {/* Polaroid */}
        <section className="mb-20">
          <SectionLabel>Polaroid — hover to lift &amp; straighten</SectionLabel>
          <div className="flex flex-wrap items-start justify-center gap-12">
            <Polaroid
              src="/images/her-1.jpg"
              alt="a photo"
              caption="hover me"
              rotate={-3}
              tape={{ corner: 'top-right', variant: 'blush' }}
            />
            <Polaroid
              src="/images/does-not-exist.jpg"
              alt="missing"
              caption="the fallback"
              rotate={3}
            />
          </div>
        </section>

        {/* Doodle library */}
        <section className="mb-20">
          <SectionLabel>Doodle — hand-drawn, draws itself on</SectionLabel>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {DOODLE_NAMES.map((name, i) => (
              <div
                key={name}
                className="flex flex-col items-center gap-3 rounded-lg bg-velvet/40 p-6 ring-1 ring-blush/10"
              >
                <div className="flex h-20 w-full items-center justify-center">
                  <Doodle
                    name={name}
                    color={i % 2 === 0 ? 'blush' : 'rosewood'}
                    className="h-16 w-24"
                  />
                </div>
                <span className="font-hand text-lg text-blush/70">{name}</span>
              </div>
            ))}
          </div>
        </section>

        {/* CTA + Progress */}
        <section className="mb-8">
          <SectionLabel>DoodleArrowCTA &amp; ProgressStars</SectionLabel>
          <div className="flex flex-col items-center gap-4">
            <DoodleArrowCTA to="/" label="come with me" />
            <p className="font-body text-sm text-blush/50">
              (7-star progress tracker is fixed at bottom-left · showing step 3)
            </p>
          </div>
        </section>
      </div>
    </PageTransition>
  )
}
