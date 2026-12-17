import { createContext, useContext } from 'react'

export interface MascotBubbleApi {
  /** Text that replaces the section bubble (and keeps it visible), or null. */
  override: string | null
  /**
   * Show custom text in the bubble, e.g. "Let me think…" while Ask Karan
   * answers (Phase 8). Pass null to go back to the section's bubble.
   */
  say: (text: string | null) => void
  /**
   * Remove the override only if it is still `text`, so a short-lived message
   * (the ⌘K tip) never cuts off a newer one (Ask Karan's "Let me think…").
   */
  clear: (text: string) => void
}

export const MascotBubbleContext = createContext<MascotBubbleApi>({
  override: null,
  say: () => {},
  clear: () => {},
})

/** Read or set the character's speech-bubble override. */
export function useMascotBubble(): MascotBubbleApi {
  return useContext(MascotBubbleContext)
}
