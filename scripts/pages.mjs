/**
 * Readies the build (out/) for GitHub Pages at https://pwfabric.com.
 * Run after `pwf build site --router path --out out`.
 *
 * - Search (scripts/search.mjs): search/<lang>.json from the page documents,
 *   search.js, and the script tag in every document. First, so the copies
 *   below carry it too.
 * - Every old address keeps answering. The engine writes each page as
 *   `<page>/index.html` and names it `/<page>/` (links, canonical address,
 *   sitemap); the site was served at `/<page>` until now. A copy of each page
 *   at `<page>.html` answers `/<page>` with the page itself, so links made to
 *   the old addresses neither break nor redirect.
 * - sitemap.xml in the order search engines had it (sorted).
 * - llms.txt and llms-full.txt from the pages' Markdown (scripts/llms.mjs).
 * - public/ copied over the build: CNAME (the custom domain), robots.txt.
 *
 * Dependency-free.
 */

import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { llmsFullTxt, llmsTxt, ORIGIN, pages } from './llms.mjs'
import { writeSearch } from './search.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const OUT = join(ROOT, 'out')
const PUBLIC = join(ROOT, 'public')
if (!existsSync(join(OUT, 'index.html'))) throw new Error('pages: out/index.html not found; run pwf build first')

const list = pages()
const indexes = writeSearch(OUT, list)

for (const page of list) {
  const file = join(OUT, page.route, 'index.html')
  if (!existsSync(file)) throw new Error(`pages: ${page.route || '/'} has no document in out/`)
  if (page.route) copyFileSync(file, join(OUT, `${page.route}.html`))
}

const urls = list.map((p) => p.url).sort()
writeFileSync(
  join(OUT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => `  <url><loc>${u}</loc></url>\n`).join('') +
    '</urlset>\n',
)
writeFileSync(join(OUT, 'llms.txt'), llmsTxt(list))
writeFileSync(join(OUT, 'llms-full.txt'), llmsFullTxt(list))

// public/ last: its files are the site's own and replace the build's.
const copy = (from, to) => {
  mkdirSync(to, { recursive: true })
  for (const name of readdirSync(from)) {
    if (statSync(join(from, name)).isDirectory()) copy(join(from, name), join(to, name))
    else copyFileSync(join(from, name), join(to, name))
  }
}
copy(PUBLIC, OUT)

console.log(`pages: ${list.length} pages, each also at its old address (<page>.html); sitemap.xml, llms.txt, llms-full.txt, public/ written to out/`)
for (const i of indexes) console.log(`search: ${i.file}, ${i.pages} pages, ${i.sections} sections, ${(i.bytes / 1024).toFixed(0)} KB; search.js in every page document`)
