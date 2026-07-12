import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

/**
 * Cross-fade + a small 12px rise, 400ms, ease-out. Nothing bouncy (spec §3).
 * Under reduced motion it becomes a plain fade with no travel.
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion()
  return (
    <motion.div
      initial={{ opacity: 0, y: reduced ? 0 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reduced ? 0 : 12 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="relative min-h-full"
    >
      {children}
    </motion.div>
  )
}
