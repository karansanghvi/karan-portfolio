import { useEffect, useRef, useState } from 'react'
import { shortcutTip } from '../../data/mascot'
import { withShortcut } from '../../utils/platform'
import { getFlag, setFlag } from '../../utils/storage'
import { useMascotBubble } from './mascotBubble'

interface TipConditions {
  /** The 3D character has drawn. */
  shown: boolean
  /** He is resting in the hero. */
  inHero: boolean
  mobile: boolean
  reduced: boolean
  searchOpen: boolean
}

type Phase = 'waiting' | 'showing' | 'done'

/**
 * Mini-Karan's one-time "Psst… press ⌘K to search" (desktop). Starts
 * shortcutTip.delayMs after he first appears in the hero and stays up for
 * durationMs, through the bubble's say() override.
 *
 * Once per visitor (localStorage, or once per page load without it), and
 * never if Search was already opened. It is skipped for this load if he
 * leaves the hero first, motion is reduced, or another message is up; it
 * ends early if Search opens or he leaves the hero, and gives way to any
 * newer message (Ask Karan's "Let me think…" wins).
 */
export function useShortcutTip({ shown, inHero, mobile, reduced, searchOpen }: TipConditions): void {
  const { override, say, clear } = useMascotBubble()
  const text = withShortcut(shortcutTip.text)
  const [seenBefore] = useState(() => getFlag(shortcutTip.storageKey))
  const phase = useRef<Phase>(seenBefore ? 'done' : 'waiting')
  const eligible = inHero && !mobile && !reduced && !searchOpen

  // Waiting: once he has appeared, start the countdown, or give up.
  useEffect(() => {
    if (phase.current !== 'waiting' || !shown) return
    if (!eligible || override !== null) {
      phase.current = 'done'
      return
    }
    const timer = window.setTimeout(() => {
      if (getFlag(shortcutTip.storageKey)) {
        phase.current = 'done'
        return
      }
      phase.current = 'showing'
      setFlag(shortcutTip.storageKey)
      say(text)
    }, shortcutTip.delayMs)
    return () => window.clearTimeout(timer)
  }, [shown, eligible, override, say, text])

  // Showing: take it down after durationMs, or sooner if things change.
  useEffect(() => {
    if (phase.current !== 'showing') return
    if (override !== text) {
      phase.current = 'done' // a newer message replaced it
      return
    }
    if (!eligible) {
      phase.current = 'done'
      clear(text)
      return
    }
    const timer = window.setTimeout(() => {
      phase.current = 'done'
      clear(text)
    }, shortcutTip.durationMs)
    return () => window.clearTimeout(timer)
  }, [override, eligible, clear, text])
}
