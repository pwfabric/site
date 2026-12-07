/**
 * The site's search index, built from the page documents `pwf build` wrote.
 * Used by scripts/pages.mjs; dependency-free.
 *
 * Each page is cut at its headings into sections: the part before the first
 * `h2` belongs to the page itself (no anchor), every `h2`/`h3` starts a
 * section that links to `page#<heading id>`. A section carries its heading and
 * its text, as plain words. Only the article is read: the page's Markdown,
 * which scripts/content.mjs writes into the `prose` block with the id `body`
 * (`<div data-block-id="body" data-block-type="prose">`). The navbar,
 * sidebar, breadcrumb, outline and footer are on every page and would match
 * everything.
 *
 * One index per language (`<html lang>`): `search/<lang>.json`. The site is
 * English only today, so that is `search/en.json`.
 *
 *   { "v": 1, "lang": "en",
 *     "pages":    [[url, title], …],
 *     "sections": [[page, anchor, heading, text], …] }   page: index into pages
 *
 * Arrays, not objects: the index is downloaded on the first search and every
 * repeated key would be bytes on the wire.
 */

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

/** HTML text with its character references read. */
export function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, e) => {
    if (e[0] === '#') {
      const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
      return Number.isFinite(code) ? String.fromCodePoint(code) : all
    }
    return ENTITIES[e.toLowerCase()] ?? all
  })
}

const BLOCK = /<\/?(?:p|div|li|ul|ol|pre|table|thead|tbody|tr|td|th|blockquote|section|figure|figcaption|aside|dl|dt|dd|br|hr|h[1-6])\b[^>]*>/gi

/**
 * The words a reader sees in a piece of HTML: block edges become spaces, inline tags vanish.
 * A heading's `#` link (`aria-hidden`) and a code block's Copy button are not words of the page.
 */
export function htmlText(html) {
  const text = html
    .replace(/<(style|script|template|button|svg|noscript)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<a\b[^>]*\baria-hidden="true"[^>]*>[\s\S]*?<\/a>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(BLOCK, ' ')
    .replace(/<[^>]+>/g, '')
  return decodeEntities(text).replace(/\s+/g, ' ').trim()
}

/** The article's opening tag: the `prose` block with the id `body`, attributes in any order. */
const ARTICLE_OPEN = /<div\b(?=[^>]*\bdata-block-id="body")(?=[^>]*\bdata-block-type="prose")[^>]*>/

/** The inside of the page's article, or null when the document has none. */
export function articleHtml(html) {
  const open = ARTICLE_OPEN.exec(html)
  if (!open) return null
  const start = open.index + open[0].length
  // Its end is the </div> that closes it: count the <div>s opened inside it.
  // Code in the article is escaped (&lt;div), so every tag here is markup.
  const tags = /<(\/?)div\b[^>]*>/gi
  tags.lastIndex = start
  let depth = 1
  for (let m; (m = tags.exec(html)); ) {
    depth += m[1] ? -1 : 1
    if (depth === 0) return html.slice(start, m.index)
  }
  return null
}

/**
 * A page document as `{ lang, title, sections: [{ anchor, heading, text }] }`,
 * or null when it is no page to find (no article, or `noindex`).
 */
export function pageSections(html) {
  if (/<meta name="robots" content="[^"]*noindex/i.test(html)) return null
  const article = articleHtml(html)
  if (article === null) return null
  const lang = /<html\b[^>]*\blang="([^"]+)"/i.exec(html)?.[1] ?? 'en'
  const h1 = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(article)
  const docTitle = /<title>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? ''
  const title = h1 ? htmlText(h1[1]) : htmlText(docTitle)

  const sections = []
  const heading = /<h([23])\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/gi
  let cut = 0
  let current = { anchor: '', heading: title }
  const close = (end) => {
    const body = article.slice(cut, end).replace(/<h1\b[\s\S]*?<\/h1>/i, ' ')
    const text = htmlText(body)
    if (current.anchor || text) sections.push({ ...current, text })
  }
  for (let m; (m = heading.exec(article)); ) {
    close(m.index)
    cut = m.index + m[0].length
    current = { anchor: decodeEntities(m[2]), heading: htmlText(m[3]) }
  }
  close(article.length)
  return { lang, title, sections }
}

/**
 * The indexes of `pages` (`[{ url, html }]`), one per language:
 * `Map<lang, index>`. Pages keep their order (the site's reading order).
 */
export function buildIndexes(pages) {
  const byLang = new Map()
  for (const { url, html } of pages) {
    const page = pageSections(html)
    if (!page) continue
    let index = byLang.get(page.lang)
    if (!index) byLang.set(page.lang, (index = { v: 1, lang: page.lang, pages: [], sections: [] }))
    const n = index.pages.push([url, page.title]) - 1
    for (const s of page.sections) index.sections.push([n, s.anchor, s.heading, s.text])
  }
  return byLang
}

/** A language tag as a file name: `en` → `search/en.json`, `pt-BR` → `search/pt-br.json`. */
export const indexFile = (lang) => `search/${lang.toLowerCase().replace(/[^a-z0-9-]/g, '')}.json`
