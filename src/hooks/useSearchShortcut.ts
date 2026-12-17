import { useEffect, useLayoutEffect, useRef } from 'react'
import { SEARCH_INPUT_ID } from '../components/panels/panelIds'
import { isApplePlatform } from '../utils/platform'

/** Inputs that take typed text (not checkboxes, buttons, ranges…). */
const TEXT_INPUT_TYPES = new Set(['text', 'search', 'email', 'url', 'tel', 'password', 'number'])

function isTextField(el: Element | null): boolean {
  if (!el) return false
  if (el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) return true
  if (el instanceof HTMLInputElement) return TEXT_INPUT_TYPES.has(el.type)
  return el instanceof HTMLElement && el.isContentEditable
}

/** ⌘K on Apple platforms, Ctrl+K elsewhere; no other modifiers. */
function isShortcut(e: KeyboardEvent): boolean {
  if (e.altKey || e.shiftKey) return false
  const mod = isApplePlatform ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey
  return mod && (e.key.toLowerCase() === 'k' || e.code === 'KeyK')
}

/**
 * One window keydown listener for the search shortcut, while `enabled`.
 * It never fires while typing in another text field (the Ask Karan input,
 * say), only in the Search input itself, so the shortcut can close Search.
 * Only the shortcut's own default is prevented.
 */
export function useSearchShortcut(enabled: boolean, onShortcut: () => void): void {
  const handler = useRef(onShortcut)
  useLayoutEffect(() => {
    handler.current = onShortcut
  }, [onShortcut])

  useEffect(() => {
    if (!enabled) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isShortcut(e)) return
      const focused = document.activeElement
      if (isTextField(focused) && focused?.id !== SEARCH_INPUT_ID) return
      e.preventDefault()
      if (e.repeat) return // holding the keys doesn't flicker the panel
      handler.current()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [enabled])
}
