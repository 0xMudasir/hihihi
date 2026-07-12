import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Starfield from './components/Starfield'
import ProgressStars from './components/ProgressStars'
import { SkyProvider } from './sky/SkyContext'

// The linear journey, in order. Drives the persistent progress tracker.
const JOURNEY = ['/', '/us', '/why', '/sky', '/letter', '/wish', '/cake']

// Lazy-load pages to keep the initial bundle small (spec §1).
const Arrival = lazy(() => import('./pages/Arrival'))
const Polaroids = lazy(() => import('./pages/Polaroids'))
const Reasons = lazy(() => import('./pages/Reasons'))
const Sky = lazy(() => import('./pages/Sky'))
const Letter = lazy(() => import('./pages/Letter'))
const Wish = lazy(() => import('./pages/Wish'))
const Cake = lazy(() => import('./pages/Cake'))

// Dev-only scrapbook kit showcase (Phase 2). Never shipped to production.
const KitDemo = lazy(() => import('./pages/KitDemo'))

// Each route gets its own Suspense boundary so an incoming lazy chunk never
// interrupts the outgoing page's exit animation.
const withSuspense = (el: React.ReactNode) => (
  <Suspense fallback={null}>{el}</Suspense>
)

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={withSuspense(<Arrival />)} />
        <Route path="/us" element={withSuspense(<Polaroids />)} />
        <Route path="/why" element={withSuspense(<Reasons />)} />
        <Route path="/sky" element={withSuspense(<Sky />)} />
        <Route path="/letter" element={withSuspense(<Letter />)} />
        <Route path="/wish" element={withSuspense(<Wish />)} />
        <Route path="/cake" element={withSuspense(<Cake />)} />
        {import.meta.env.DEV && (
          <Route path="/kit" element={withSuspense(<KitDemo />)} />
        )}
      </Routes>
    </AnimatePresence>
  )
}

// Persistent, like the starfield — lives outside AnimatePresence so it never
// remounts. Hidden on any route that isn't part of the 7-page journey.
function JourneyProgress() {
  const { pathname } = useLocation()
  const index = JOURNEY.indexOf(pathname)
  if (index < 0) return null
  return <ProgressStars current={index} />
}

export default function App() {
  return (
    <SkyProvider>
      <BrowserRouter>
        {/* The persistent night — mounted once, outside the routes, forever. */}
        <Starfield />
        <main className="relative z-10">
          <AnimatedRoutes />
        </main>
        <JourneyProgress />
      </BrowserRouter>
    </SkyProvider>
  )
}
