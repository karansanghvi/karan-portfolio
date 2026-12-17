interface UADataNavigator extends Navigator {
  userAgentData?: { platform?: string }
}

/** Mac or iPad/iPhone: the shortcut uses ⌘ there and Ctrl everywhere else. Checked once. */
function detectApple(): boolean {
  if (typeof navigator === 'undefined') return false
  const nav = navigator as UADataNavigator
  const platform = nav.userAgentData?.platform || nav.platform || nav.userAgent || ''
  // iPadOS reports "MacIntel", so it falls under Mac.
  return /mac|iphone|ipad|ipod/i.test(platform)
}

export const isApplePlatform = detectApple()

/** The search shortcut as shown to the visitor: "⌘K" or "Ctrl K". */
export const shortcutKeyLabel = isApplePlatform ? '⌘K' : 'Ctrl K'

/** The same shortcut for aria-keyshortcuts. */
export const shortcutAriaKeys = isApplePlatform ? 'Meta+K' : 'Control+K'

/** Fills `{key}` in a data string with the platform's shortcut label. */
export function withShortcut(template: string): string {
  return template.replaceAll('{key}', shortcutKeyLabel)
}
