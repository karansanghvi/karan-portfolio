import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { MascotBubbleContext } from './mascotBubble'

/** Holds the speech-bubble override for the character (see useMascotBubble). */
function MascotBubbleProvider({ children }: { children: ReactNode }) {
  const [override, say] = useState<string | null>(null)
  const clear = useCallback((text: string) => say((current) => (current === text ? null : current)), [])
  const value = useMemo(() => ({ override, say, clear }), [override, clear])
  return <MascotBubbleContext.Provider value={value}>{children}</MascotBubbleContext.Provider>
}

export default MascotBubbleProvider
