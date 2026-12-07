/**
 * search.js — the site's search, copied beside the pages by the build and
 * loaded by every page (`<script type="module" src="/search.js">`).
 *
 * The box is the navbar's own search field (`showSearch`); this script gives
 * it its results. On the first keystroke it fetches the index the build wrote
 * for the page's language (`search/<lang>.json`, scripts/search-index.mjs),
 * then answers every query in memory: no WebAssembly, no eval, no other
 * origin — the policy's `script-src 'self'` and `connect-src 'self'` cover it.
 *
 * Keyboard: `/` or Ctrl/Cmd+K focuses the box (on a phone it opens the menu
 * first), Arrow keys move through the results, Enter opens the one marked (or
 * the first), Escape closes the list (a second Escape is the navbar's: it
 * closes the menu). The box is a combobox, the results a listbox.
 *
 * The script is plain JavaScript in the browser's own module format, copied
 * as it is (scripts/pages.mjs); the tests import its matching functions.
 * The navbar's placeholder ("Search documentation…") is the layout's
 * (site/app/layout.receipt.json, searchPlaceholder); the words below are the
 * script's.
 */
const WORDS = { label: 'Search the documentation', loadingText: 'Searching…', noResultsText: 'No pages match. Try other words.', unavailableText: 'Search is not available right now.', resultsLabel: 'Search results' }

const LIMIT = 8
const PANEL = 'pws-search'
const LIST = 'pws-search-list'
const FIELD = '[data-block-type="navbar"] input[type="search"]'

// ── matching ───────────────────────────────────────────────────────────────

/** Lower case, no accents, dotless i as i: what a reader means when typing. */
export const fold = (s) => s.normalize('NFKD').replace(/\p{M}+/gu, '').toLowerCase().replace(/ı/g, 'i')

/** The words of a query, folded. */
export const terms = (query) => fold(query).split(/[^\p{L}\p{N}]+/u).filter(Boolean)

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** `term` at the start of a word: `one` to test, `all` to count. */
function wordStart(term) {
  const source = `(?:^|[^\\p{L}\\p{N}])${escapeRe(term)}`
  return { one: new RegExp(source, 'u'), all: new RegExp(source, 'gu') }
}

/** The index as searchable records: one per section, folded once. */
export function prepare(index) {
  return index.sections.map(([page, anchor, heading, text]) => {
    const [url, title] = index.pages[page]
    // The page's address names it too: /licence is the page a reader means by "licence"
    // even when its title is "Licensing".
    const name = `${title} ${url.split('/').pop() || url.split('/').slice(-2, -1)[0] || ''}`
    return {
      url: anchor ? `${url}#${anchor}` : url,
      page: title,
      heading: anchor ? heading : '',
      text,
      // A page's top answers to its title as a section does to its heading.
      f: { title: fold(name), heading: fold(anchor ? heading : name), text: fold(text) },
    }
  })
}

/**
 * The records that hold every word of `query` (each at the start of a word),
 * best first: a word in the heading counts most, then in the page title, then
 * how often it is in the text; a page whose title holds them all is found at
 * its top first. Ties keep the site's reading order.
 */
export function search(records, query, limit = LIMIT) {
  const words = terms(query)
  if (words.length === 0) return []
  const res = words.map(wordStart)
  const scored = []
  records.forEach((r, i) => {
    let score = 0
    for (const re of res) {
      const inTitle = re.one.test(r.f.title)
      const inHeading = re.one.test(r.f.heading)
      const inText = Math.min(5, (r.f.text.match(re.all) ?? []).length)
      if (!inTitle && !inHeading && !inText) return
      score += (inTitle ? 6 : 0) + (inHeading ? 10 : 0) + inText
    }
    // A page whose title holds the words is best found at its top.
    if (!r.heading && res.every((re) => re.one.test(r.f.title))) score += 4
    scored.push({ r, i, score })
  })
  return scored
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, limit)
    .map((s) => s.r)
}

/**
 * A short piece of `text` around the first of the query's words, as parts:
 * `[{ text, mark }]` (mark: a word the query matched). Text only — the page
 * draws it with text nodes, never as HTML.
 */
export function excerpt(text, query, around = 14) {
  const words = text.split(/\s+/).filter(Boolean)
  const res = terms(query).map((t) => new RegExp(`^[^\\p{L}\\p{N}]*${escapeRe(t)}`, 'u'))
  const hit = (w) => res.some((re) => re.test(fold(w)))
  const first = Math.max(0, words.findIndex(hit))
  const from = Math.max(0, first - Math.floor(around / 3))
  const slice = words.slice(from, from + around)
  const parts = []
  if (from > 0) parts.push({ text: '… ', mark: false })
  slice.forEach((w, i) => {
    const sep = i < slice.length - 1 ? ' ' : ''
    if (hit(w)) parts.push({ text: w, mark: true }, { text: sep, mark: false })
    else parts.push({ text: w + sep, mark: false })
  })
  if (from + around < words.length) parts.push({ text: ' …', mark: false })
  return parts.filter((p) => p.text)
}

// ── the page ───────────────────────────────────────────────────────────────

const CSS = `
.${PANEL}{position:fixed;z-index:var(--pw-z-dropdown,300);box-sizing:border-box;max-height:min(70vh,520px);overflow:auto;padding:6px;margin:0;
  font-family:var(--pw-font-family,system-ui,sans-serif);font-size:.9rem;color:var(--pw-color-text);
  background:var(--pw-color-card,#fff);border:1px solid var(--pw-color-border,#e2e8f0);border-radius:10px;box-shadow:0 18px 40px -20px rgba(2,8,23,.45)}
.${PANEL}[hidden]{display:none}
.${PANEL} p{margin:0;padding:10px 12px;color:var(--pw-color-text-muted)}
.${PANEL} p:empty{display:none}
.${PANEL} ul{list-style:none;margin:0;padding:0}
.${PANEL} a{display:block;padding:9px 12px;border-radius:8px;color:var(--pw-color-text);text-decoration:none}
.${PANEL} a:hover,.${PANEL} [aria-selected=true] a{background:var(--pw-color-sidebar-active,var(--pw-color-secondary,#f1f5f9))}
.${PANEL} [aria-selected=true] a{outline:var(--pw-focus-ring-width,2px) solid var(--pw-focus-ring-color,#2fa8e1);outline-offset:-2px}
.${PANEL} b{display:block;font-weight:600;color:var(--pw-color-link,var(--pw-color-primary-ink))}
.${PANEL} small{display:block;margin-top:2px;font-size:.82rem;line-height:1.45;color:var(--pw-color-text-muted)}
.${PANEL} mark{background:var(--pw-color-search-mark,rgba(47,168,225,.25));color:inherit;border-radius:2px}
`

function startPage() {
  let records = null
  let failed = false
  let field = null
  let results = []
  let active = -1
  let timer = 0

  const sheet = new CSSStyleSheet()
  sheet.replaceSync(CSS)
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]

  const panel = document.createElement('div')
  panel.className = PANEL
  panel.hidden = true
  const status = document.createElement('p')
  status.setAttribute('role', 'status')
  const list = document.createElement('ul')
  list.id = LIST
  list.setAttribute('role', 'listbox')
  list.setAttribute('aria-label', WORDS.resultsLabel)
  panel.append(status, list)
  document.body.append(panel)

  const lang = (document.documentElement.lang || 'en').toLowerCase().replace(/[^a-z0-9-]/g, '')
  let loading = null
  const load = () =>
    (loading ??= fetch(new URL(`search/${lang}.json`, document.baseURI))
      .then((r) => {
        if (!r.ok) throw new Error(`search/${lang}.json: ${r.status}`)
        return r.json()
      })
      .then((index) => (records = prepare(index)))
      .catch((error) => {
        failed = true
        console.error('search.js:', error)
      }))

  /** The navbar's field gets its combobox roles; React may draw it again, so this runs on every use. */
  function adopt(input) {
    field = input
    const set = (k, v) => input.getAttribute(k) !== v && input.setAttribute(k, v)
    set('role', 'combobox')
    set('aria-autocomplete', 'list')
    set('aria-controls', LIST)
    set('aria-expanded', String(!panel.hidden && results.length > 0))
    set('aria-label', WORDS.label)
    set('aria-keyshortcuts', 'Control+K Meta+K /')
    set('autocomplete', 'off')
    set('spellcheck', 'false')
  }

  function place() {
    if (!field || panel.hidden) return
    const box = field.closest('form') ?? field
    const r = box.getBoundingClientRect()
    const vw = document.documentElement.clientWidth
    const width = Math.min(560, vw - 32)
    const left = vw < 640 ? 16 : Math.max(16, Math.min(r.left, vw - 16 - width))
    // Under the field, unless the field is low on the screen (on a phone it is at the
    // end of the open menu): then above it, where there is more room.
    const vh = window.innerHeight
    const below = vh - r.bottom - 22
    const above = r.top - 22
    const under = below >= 240 || below >= above
    panel.style.top = under ? `${Math.round(r.bottom + 6)}px` : 'auto'
    panel.style.bottom = under ? 'auto' : `${Math.round(vh - r.top + 6)}px`
    panel.style.maxHeight = `${Math.round(Math.max(120, Math.min(520, under ? below : above)))}px`
    panel.style.left = `${Math.round(left)}px`
    panel.style.width = `${Math.round(width)}px`
  }

  function close() {
    panel.hidden = true
    active = -1
    if (field) {
      field.setAttribute('aria-expanded', 'false')
      field.removeAttribute('aria-activedescendant')
    }
  }

  function mark(i) {
    active = i
    list.querySelectorAll('[role=option]').forEach((li, n) => li.setAttribute('aria-selected', String(n === i)))
    if (!field) return
    if (i >= 0) {
      field.setAttribute('aria-activedescendant', `${LIST}-${i}`)
      list.children[i]?.scrollIntoView({ block: 'nearest' })
    } else field.removeAttribute('aria-activedescendant')
  }

  function draw(query) {
    list.replaceChildren()
    results = []
    active = -1
    if (!query.trim()) return close()
    panel.hidden = false
    if (failed) status.textContent = WORDS.unavailableText
    else if (!records) status.textContent = WORDS.loadingText
    else {
      results = search(records, query)
      status.textContent = results.length ? '' : WORDS.noResultsText
      results.forEach((r, i) => {
        const li = document.createElement('li')
        li.id = `${LIST}-${i}`
        li.setAttribute('role', 'option')
        li.setAttribute('aria-selected', 'false')
        const a = document.createElement('a')
        a.href = r.url
        a.tabIndex = -1
        const title = document.createElement('b')
        title.textContent = r.heading ? `${r.page} › ${r.heading}` : r.page
        const text = document.createElement('small')
        for (const part of excerpt(r.text, query)) {
          if (part.mark) {
            const m = document.createElement('mark')
            m.textContent = part.text
            text.append(m)
          } else text.append(part.text)
        }
        a.append(title, text)
        li.append(a)
        list.append(li)
      })
    }
    field?.setAttribute('aria-expanded', String(results.length > 0))
    if (field) field.removeAttribute('aria-activedescendant')
    place()
  }

  const isField = (el) => el instanceof HTMLInputElement && el.matches(FIELD)

  function ask() {
    clearTimeout(timer)
    const query = field?.value ?? ''
    if (!records && !failed && query.trim()) {
      draw(query)
      load().then(() => field && draw(field.value))
      return
    }
    timer = setTimeout(() => draw(query), 60)
  }

  document.addEventListener('focusin', (e) => {
    if (!isField(e.target)) return
    adopt(e.target)
    if (e.target.value.trim()) draw(e.target.value)
  })
  document.addEventListener('input', (e) => {
    if (!isField(e.target)) return
    adopt(e.target)
    ask()
  })

  // Capture: before the navbar's own Escape (which closes the phone menu) and before a form submit.
  window.addEventListener(
    'keydown',
    (e) => {
      if (isField(e.target)) {
        adopt(e.target)
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          if (panel.hidden) draw(e.target.value)
          if (!results.length) return
          e.preventDefault()
          const n = results.length
          mark(e.key === 'ArrowDown' ? (active + 1) % n : (active - 1 + n) % n)
        } else if (e.key === 'Enter') {
          e.preventDefault()
          const r = results[active >= 0 ? active : 0]
          if (r && !panel.hidden) {
            close()
            location.assign(r.url)
          }
        } else if (e.key === 'Escape' && !panel.hidden) {
          e.preventDefault()
          e.stopPropagation()
          close()
        }
        return
      }
      const t = e.target
      const typing = t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))
      const shortcut = e.key === '/' ? !typing && !e.ctrlKey && !e.metaKey && !e.altKey : (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'
      if (!shortcut) return
      e.preventDefault()
      focusField()
    },
    true
  )

  /** Focuses the visible field; on a phone the field is in the closed menu, so the menu opens first. */
  function focusField(tries = 10) {
    const visible = [...document.querySelectorAll(FIELD)].find((el) => el.getClientRects().length > 0)
    if (visible) {
      visible.focus()
      visible.select()
      return
    }
    const menu = document.querySelector('[data-block-type="navbar"] button[aria-controls][aria-expanded="false"]')
    if (menu && tries === 10) menu.click()
    if (tries > 0) requestAnimationFrame(() => focusField(tries - 1))
  }

  document.addEventListener('pointerdown', (e) => {
    if (panel.hidden || panel.contains(e.target) || isField(e.target)) return
    close()
  })
  list.addEventListener('click', () => close())
  window.addEventListener('resize', place)
  // Capture: the open phone menu scrolls inside the navbar, not the window.
  document.addEventListener('scroll', place, { passive: true, capture: true })
  window.addEventListener('hashchange', close)
}

if (typeof document !== 'undefined') {
  if (document.body) startPage()
  else document.addEventListener('DOMContentLoaded', startPage, { once: true })
}
