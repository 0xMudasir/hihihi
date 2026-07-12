import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Doodle from './Doodle'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

/**
 * The single soft "next" affordance at the bottom of each page: a Caveat label
 * over a hand-drawn arrow. No navbar, no page numbers — just this.
 *
 * When `disabled` (e.g. page 4 before the moon is found) it renders as quiet,
 * non-clickable text instead of a link.
 */

type DoodleArrowCTAProps = {
  to: string
  label: string
  disabled?: boolean
  className?: string
}

export default function DoodleArrowCTA({
  to,
  label,
  disabled = false,
  className = '',
}: DoodleArrowCTAProps) {
  const reduced = usePrefersReducedMotion()

  if (disabled) {
    return (
      <div
        className={`flex flex-col items-center gap-1 opacity-60 ${className}`}
        aria-disabled="true"
      >
        <span className="font-hand text-lg text-blush/70">{label}</span>
      </div>
    )
  }

  return (
    <motion.div
      className={`inline-flex flex-col items-center gap-1 ${className}`}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Link
        to={to}
        className="group flex flex-col items-center gap-1 rounded-lg px-3 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blush"
      >
        <span className="font-hand text-lg text-blush transition-colors group-hover:text-starlight">
          {label}
        </span>
        <motion.span
          // arrow points down toward the next page; a gentle bob invites the tap
          animate={reduced ? undefined : { y: [0, 4, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          className="text-blush"
        >
          <Doodle
            name="arrow"
            color="blush"
            className="h-8 w-16 rotate-90"
            onView={false}
          />
        </motion.span>
      </Link>
    </motion.div>
  )
}
