/**
 * The site's search, which `pwf build` does not write: run by scripts/pages.mjs
 * on out/ before the pages are copied to their old addresses.
 *
 * - One index per language under /search/ (scripts/search-index.mjs), read
 *   from the page documents the engine wrote.
 * - /search.js (scripts/search-client.js, copied as it is), which every page
 *   document loads before `</body>`. A block may not load code or fetch, so
 *   the script gives the navbar's own search field (`showSearch`) its results.
 *
 * It needs nothing the engine's Content Security Policy (each document's
 * `<meta http-equiv>`) does not already allow: `script-src 'self'` loads the
 * script, `connect-src 'self'` fetches the index, and the script's styles go
 * in through a constructed stylesheet. The policy is left as the engine wrote
 * it.
 *
 * Dependency-free; the helpers are exported for the tests.
 */

import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildIndexes, indexFile } from './search-index.mjs'

export const SEARCH_SCRIPT = '<script type="module" src="/search.js"></script>'
const CLIENT = fileURLToPath(new URL('./search-client.js', import.meta.url))

/** A page document with the search script before `</body>` (once). */
export function withSearch(html) {
  if (html.includes(SEARCH_SCRIPT)) return html
  if (!html.includes('</body>')) throw new Error('search: a document has no </body>')
  return html.replace('</body>', () => `${SEARCH_SCRIPT}\n</body>`)
}

/** The engine's own folders at the top of out/: none holds a page. */
const NOT_PAGES = new Set(['assets', 'blocks', 'engines', 'shims', 'pwpack', 'search'])

/** Every `.html` file under `dir`, as paths relative to it with `/`. */
export function htmlFiles(dir, base = dir) {
  const out = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) {
      if (dir === base && NOT_PAGES.has(name)) continue
      out.push(...htmlFiles(full, base))
    } else if (name.endsWith('.html')) out.push(relative(base, full).split(sep).join('/'))
  }
  return out.sort()
}

/** The address a page route is served at: `/` or `/<route>/`. */
export const pageUrl = (route) => (route ? `/${route}/` : '/')

/** The site's pages in reading order (`[{ route }]`), each with its address and the document the build wrote. */
export function pageDocuments(out, list) {
  return list.map(({ route }) => {
    const file = join(out, route, 'index.html')
    if (!existsSync(file)) throw new Error(`search: ${route || '/'} has no document in out/`)
    return { url: pageUrl(route), html: readFileSync(file, 'utf8') }
  })
}

/** Writes `search/<lang>.json` for each language; returns `[{ file, lang, pages, sections, bytes }]`. */
export function writeSearchIndexes(out, pages) {
  mkdirSync(join(out, 'search'), { recursive: true })
  return [...buildIndexes(pages)].map(([lang, index]) => {
    const file = indexFile(lang)
    const json = JSON.stringify(index)
    writeFileSync(join(out, file), json)
    return { file, lang, pages: index.pages.length, sections: index.sections.length, bytes: Buffer.byteLength(json) }
  })
}

/** The whole step on `out`: the indexes, search.js, and the script tag in every page document. */
export function writeSearch(out, list) {
  const indexes = writeSearchIndexes(out, pageDocuments(out, list))
  if (indexes.length === 0) throw new Error('search: no page has an article to index')
  for (const file of htmlFiles(out)) {
    const full = join(out, file)
    writeFileSync(full, withSearch(readFileSync(full, 'utf8')))
  }
  copyFileSync(CLIENT, join(out, 'search.js'))
  return indexes
}
