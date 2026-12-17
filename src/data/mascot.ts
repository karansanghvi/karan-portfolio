import { extensions } from './extensions'
import type { Extension } from './types'

/** Mini-Karan's texts outside the section bubbles. `{key}` becomes ⌘K or Ctrl K. */

/** One-time tip in the hero (desktop), via the bubble's say() override. */
export const shortcutTip = {
  text: 'Psst… press {key} to search',
  /** Wait after he first appears in the hero. */
  delayMs: 4000,
  /** How long the tip stays up. */
  durationMs: 4000,
  /** localStorage flag: set once the tip has shown, or Search has been opened. */
  storageKey: 'karan:search-tip-seen',
}

/** Shown in his spot while the 3D code downloads, if that takes a while. */
export const mascotLoader = {
  prompt: '$',
  text: 'loading mini-karan',
  /** Braille spinner frames, cycled in order. */
  spinner: ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'],
  /** Only appears if the 3D code is still downloading after this long. */
  showAfterMs: 300,
  frameMs: 80,
}

/** The cubes he juggles on Skills: Extensions entries, picked by their monogram. */
const jugglingCubeShorts = ['Py', 'Re', 'TS']

export const jugglingCubes: Pick<Extension, 'short' | 'color'>[] = jugglingCubeShorts.map((short) => {
  const extension = extensions.find((e) => e.short === short)
  if (!extension) throw new Error(`No extension with the monogram "${short}"`)
  return { short: extension.short, color: extension.color }
})
