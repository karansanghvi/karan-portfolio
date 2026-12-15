import type { ScrollTarget } from '../data/types'

/**
 * Scrolls to a section or project card. Smoothness and the header offset come
 * from global.css (scroll-behavior, scroll-padding-top), so reduced motion
 * jumps instantly.
 */
export function scrollToTarget(target: ScrollTarget) {
  document.getElementById(target)?.scrollIntoView({ block: 'start' })
}
