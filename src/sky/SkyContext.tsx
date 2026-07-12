import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'

/**
 * A tiny channel between the finale (the cake page) and the persistent
 * Starfield, which lives outside the router. When the cake becomes the sky,
 * the cake calls `setFinale(true)` and the Starfield brightens and throws
 * more shooting stars.
 */
type SkyState = { finale: boolean; setFinale: (v: boolean) => void }

const SkyContext = createContext<SkyState>({ finale: false, setFinale: () => {} })

export function SkyProvider({ children }: { children: ReactNode }) {
  const [finale, setFinale] = useState(false)
  return <SkyContext.Provider value={{ finale, setFinale }}>{children}</SkyContext.Provider>
}

export const useSky = () => useContext(SkyContext)
