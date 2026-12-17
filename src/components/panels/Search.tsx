import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { searchIndex, searchLabels } from '../../data/searchIndex'
import type { SearchEntry } from '../../data/types'
import { shortcutKeyLabel } from '../../utils/platform'
import { scrollToTarget } from '../../utils/scrollToTarget'
import { SEARCH_INPUT_ID } from './panelIds'
import './Search.css'

/** The design shows the first 13 entries when empty, at most 12 matches while typing. */
const MAX_EMPTY = 13
const MAX_RESULTS = 12

/** Scrolls to a place on the page, or opens a file in a new tab. */
function open(entry: SearchEntry) {
  if (entry.kind === 'file') window.open(entry.href, '_blank', 'noopener')
  else scrollToTarget(entry.target)
}

function find(query: string): SearchEntry[] {
  const q = query.trim().toLowerCase()
  if (!q) return searchIndex.slice(0, MAX_EMPTY)
  return searchIndex.filter((e) => `${e.label} ${e.keywords}`.toLowerCase().includes(q)).slice(0, MAX_RESULTS)
}

/**
 * Search as a combobox: the input keeps focus, ArrowUp/ArrowDown move the
 * highlight through the results (aria-activedescendant), Enter opens the
 * highlighted result or the first one. Escape closes the panel (SidePanel).
 */
function Search() {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(-1)
  const input = useRef<HTMLInputElement>(null)
  const id = useId()
  const listId = `${id}-results`
  const countId = `${id}-count`
  const results = find(query)
  const q = query.trim()

  useEffect(() => input.current?.focus(), [])

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!results.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => (a + 1) % results.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (a <= 0 ? results.length - 1 : a - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      open(results[active] ?? results[0])
    }
  }

  const count = q
    ? `${results.length}${results.length === 1 ? searchLabels.resultSingular : searchLabels.resultPlural}`
    : searchLabels.emptyHint

  return (
    <>
      <div className="search__field">
        <input
          ref={input}
          id={SEARCH_INPUT_ID}
          type="text"
          className="search__input"
          role="combobox"
          aria-label={searchLabels.inputAriaLabel}
          aria-autocomplete="list"
          aria-expanded={results.length > 0}
          aria-controls={listId}
          aria-activedescendant={active >= 0 && results[active] ? `${listId}-${active}` : undefined}
          aria-describedby={countId}
          placeholder={searchLabels.placeholder}
          value={query}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(-1)
          }}
          onKeyDown={onKeyDown}
        />
        {/* Visual hint only: the search button's label already announces the shortcut. */}
        {query === '' && (
          <kbd className="search__key" aria-hidden="true">
            {shortcutKeyLabel}
          </kbd>
        )}
      </div>
      <div id={countId} className="panel-meta search__count" aria-live="polite">
        {count}
      </div>
      <ul id={listId} className="search__results" role="listbox" aria-label={searchLabels.resultsAriaLabel}>
        {results.map((r, k) => (
          <li
            key={`${r.kind}-${r.label}`}
            id={`${listId}-${k}`}
            role="option"
            aria-selected={k === active}
            className={k === active ? 'panel-row search__result search__result--active' : 'panel-row search__result'}
            onMouseEnter={() => setActive(k)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => open(r)}
          >
            <span className="search__label">{r.label}</span>
            <span className="search__where">
              {r.kind} · {r.path}
              {r.kind === 'file' && (
                <>
                  <span aria-hidden="true"> ↗</span>
                  <span className="visually-hidden"> {searchLabels.newTab}</span>
                </>
              )}
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}

export default Search
