import { speechBubble } from './mascotTheme'

/**
 * Where the bubble sits relative to his head:
 * - left / right: beside and above his head, tail slanting toward him
 * - above: centred over his head (phones, hero)
 * - aboveLeft: over his head, extending left (phones, bottom-right corner)
 */
export type BubblePlacement = 'left' | 'right' | 'above' | 'aboveLeft'

export interface BubbleAnchor {
  /** Tail tip in the 390 px canvas. */
  x: number
  y: number
}

/**
 * The tail tip for a pose and placement. `side` is the page side he is on
 * (1 right, −1 left); he turns toward the content, which shifts his head.
 */
export function bubbleAnchor(placement: BubblePlacement, standing: boolean, side: number): BubbleAnchor {
  const head = standing ? speechBubble.head.standing : speechBubble.head.seated
  const tip = standing ? speechBubble.tip.standing : speechBubble.tip.seated
  const headX = head.x + head.sideShift * side
  switch (placement) {
    case 'left':
      return { x: headX - tip.dx, y: tip.y }
    case 'right':
      return { x: headX + tip.dx, y: tip.y }
    default:
      return { x: headX, y: head.top - speechBubble.tip.aboveGap }
  }
}
