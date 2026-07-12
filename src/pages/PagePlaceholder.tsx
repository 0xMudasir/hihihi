import PageTransition from '../components/PageTransition'

/**
 * Phase 1 skeleton. Each route renders only its name so we can verify the
 * persistent starfield and the page transitions before any real content lands.
 * These get replaced page-by-page in later phases.
 */
export default function PagePlaceholder({
  name,
  route,
}: {
  name: string
  route: string
}) {
  return (
    <PageTransition>
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="font-display text-2xl font-light tracking-wide text-parchment">
          {name}
        </h1>
        <p className="font-hand text-lg text-blush/70">{route}</p>
      </div>
    </PageTransition>
  )
}
