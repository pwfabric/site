/**
 * Writes each page's Markdown (content/**\/*.md) into its receipt
 * (site/app/surfaces/<page>.receipt.json), so the Markdown stays the source
 * and the app is what the engine builds.
 *
 *   node scripts/content.mjs           update the receipts
 *   node scripts/content.mjs --check   change nothing; exit 1 when a receipt
 *                                      is not what its Markdown gives
 *
 * Per page it sets: the article text (typographic quotes outside code, as the
 * old site printed them), the "Copy page" text (the Markdown as written), the
 * "On This Page" entries (h2 and h3, with the anchors the text's headings
 * get), "Last updated on" (frontmatter `updated`), the edit and feedback
 * links, and the title and description (receipt and app/plan.json).
 * Breadcrumbs, previous/next and the sidebar are the receipts' own: a new
 * page is added with `pwf page add` and those blocks by hand.
 *
 * A landing page (`"layout": false` in its receipt: home, architecture,
 * foundation) draws its own hero and sections around the article, so it
 * carries its own copies of the layout's navbar, footer and sidebar: this
 * script keeps each copy equal to the layout's block of the same id. Its
 * article leaves out the Markdown's h1 (the hero holds the page's h1), and it
 * may leave out the copy button, the "On This Page" list and the edit links.
 * Dependency-free.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const CONTENT = join(ROOT, 'content')
const APP = join(ROOT, 'site')
const SOURCE = 'https://github.com/pwfabric/site/blob/main/content'
const ISSUES = 'https://github.com/pwfabric/pwfabric/issues/new'
const check = process.argv.includes('--check')

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const json = (value) => JSON.stringify(value, null, 2) + '\n'

/** The content file of a page key: home → index.md, a folder's overview → <folder>/index.md. */
function contentFile(key) {
  if (key === 'home') return 'index.md'
  return existsSync(join(CONTENT, key, 'index.md')) ? `${key}/index.md` : `${key}.md`
}

/** Frontmatter fields and the Markdown after them. */
function readPage(rel) {
  const raw = readFileSync(join(CONTENT, rel), 'utf8').replace(/\r\n/g, '\n')
  const match = /^---\n([\s\S]*?)\n---\n/.exec(raw)
  if (!match) throw new Error(`${rel}: no frontmatter`)
  const meta = {}
  for (const line of match[1].split('\n')) {
    const kv = /^(\w+):\s*(.*)$/.exec(line)
    if (kv) meta[kv[1]] = kv[2].replace(/^(['"])(.*)\1$/, '$2')
  }
  for (const field of ['title', 'description', 'updated']) {
    if (!meta[field]) throw new Error(`${rel}: frontmatter has no ${field}`)
  }
  const body = raw.slice(match[0].length).replace(/\{\/\*[\s\S]*?\*\/\}/g, '').trim() + '\n'
  return { ...meta, body }
}

/**
 * Typographic quotes in Markdown text, as the old site printed them; fenced
 * code, code spans (which may wrap onto the next line) and link addresses
 * untouched. A quotation may wrap onto the next line too.
 */
function quotes(md) {
  const text = (t) =>
    t
      .replace(/"((?:[^"\n]|\n(?!\n))*)"/g, "“$1”")
      .replace(/(^|[\s(])'([^'\n]+)'(?=[\s.,;:!?)]|$)/gmu, "$1‘$2’")
      .replace(/([\p{L}\p{N}])'([\p{L}\p{N}])/gu, "$1’$2")
      .replace(/([\p{L}\p{N}])'(?=[\s.,;:!?)]|$)/gmu, "$1’")
      .replace(/(\u0000)'(?=\p{L})/gu, "$1’") // after a code span: `pwf dev`'s
  // Code spans and link addresses are set aside while the quotes are set, so a
  // quotation that holds a code span still pairs: "the user runs `pwf publish`".
  const prose = (chunk) => {
    const kept = []
    const masked = chunk.replace(/`(?:[^`\n]|\n(?!\n))+`|\]\([^)\n]*\)/g, (m) => {
      kept.push(m)
      return `\u0000${kept.length - 1}\u0000`
    })
    return text(masked).replace(/\u0000(\d+)\u0000/g, (_, i) => kept[Number(i)])
  }
  // Runs of lines outside fences are quoted as one piece, so a code span
  // that wraps keeps its quotes straight; fenced lines are left as written.
  const lines = []
  let fence = false
  let run = []
  const flush = () => {
    if (run.length) lines.push(...prose(run.join("\n")).split("\n"))
    run = []
  }
  for (const line of md.split("\n")) {
    if (/^```/.test(line.trim())) {
      flush()
      lines.push(line)
      fence = !fence
    } else if (fence) lines.push(line)
    else run.push(line)
  }
  flush()
  return lines.join("\n")
}

/** h2 and h3 of the Markdown with the anchors the article gives them (GitHub's rules). */
function toc(md) {
  const used = new Set()
  const items = []
  let fence = false
  for (const line of md.split('\n')) {
    if (/^```/.test(line.trim())) {
      fence = !fence
      continue
    }
    const h = !fence && /^(#{1,6})\s+(.*)$/.exec(line.trim())
    if (!h) continue
    const label = h[2]
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[`*_]/g, '')
    const base =
      label
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9 _-]/g, '')
        .trim()
        .replace(/ /g, '-')
        .slice(0, 100) || 'section'
    let id = base
    for (let n = 1; used.has(id); n++) id = `${base}-${n}`
    used.add(id)
    if (h[1].length === 2 || h[1].length === 3) items.push({ label: quotes(label), href: `#${id}`, level: h[1].length })
  }
  return items
}

/**
 * A page's `{{` written so the engine shows it as text. Since 5.3.0 a page
 * with an expression in its blocks is drawn by the data-bound renderer, which
 * resolves every `{{…}}` in a bindable prop (the article's `content`, the
 * "Copy page" `value`): `{{Product}}` in a sample drew as an empty string.
 * Each `{{` becomes the expression `{{'{{'}}`, which resolves to `{{`; what
 * follows it is text. (A prop declared `bindable: false` would keep it too,
 * but `pwf validate` warns of every `{{` in one, BLOCK_PROP_NOT_BINDABLE.)
 */
const literal = (md) => md.replace(/\{\{/g, "{{'{{'}}")

const longDate = (day) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })

function find(node, id) {
  if (!node || typeof node !== 'object') return undefined
  if (node.id === id && node.type) return node
  for (const value of Object.values(node)) {
    const hit = find(value, id)
    if (hit) return hit
  }
  return undefined
}

const pwpack = readJson(join(APP, 'pwpack.json'))
const layout = readJson(join(APP, 'app/layout.receipt.json'))
/** The layout blocks a landing page carries copies of. */
const LAYOUT_COPIES = ['nav', 'nav-style', 'foot', 'side-col']
/** Blocks a landing page may leave out. */
const OPTIONAL_ON_LANDING = new Set(['copy-page', 'toc', 'edit', 'feedback'])

/** Replace every block of `node` whose id is `id` with a copy of `block`. */
function replaceBlock(node, id, block) {
  if (!node || typeof node !== 'object') return
  for (const [k, v] of Object.entries(node)) {
    if (v && typeof v === 'object' && v.id === id && v.type) node[k] = structuredClone(block)
    else replaceBlock(v, id, block)
  }
}
const planFile = join(APP, 'app/plan.json')
const plan = readJson(planFile)
const stale = []
const write = (file, before, after) => {
  if (before === after) return
  stale.push(file.slice(ROOT.length).replace(/\\/g, '/'))
  if (!check) writeFileSync(file, after)
}

for (const key of pwpack.app.surfaceOrder) {
  const rel = contentFile(key)
  const page = readPage(rel)
  const file = join(APP, 'app/surfaces', `${key}.receipt.json`)
  const before = readFileSync(file, 'utf8')
  const receipt = JSON.parse(before)
  const landing = receipt.layout === false
  if (landing) for (const id of LAYOUT_COPIES) replaceBlock(receipt, id, find(layout, id))
  const set = (id, props) => {
    const block = find(receipt, id)
    if (!block && landing && OPTIONAL_ON_LANDING.has(id)) return
    if (!block) throw new Error(`${key}: no block "${id}" in its receipt`)
    Object.assign(block.props, props)
  }
  if ('title' in receipt) receipt.title = page.title // the home page has none: it is the app's title
  receipt.description = page.description
  const article = landing ? page.body.replace(/^# .*\n+/, '') : page.body
  set('body', { content: literal(quotes(article)) })
  set('copy-page', { value: literal(page.body) })
  set('toc', { items: toc(page.body) })
  set('updated', { content: `Last updated on ${longDate(page.updated)}` })
  set('edit', { href: `${SOURCE}/${rel}` })
  set('feedback', {
    href: `${ISSUES}?title=${encodeURIComponent(`Feedback for “${page.title}”`)}&labels=feedback`,
  })
  write(file, before, json(receipt))

  const surface = plan.surfaces.find((s) => s.key === key)
  if (!surface) throw new Error(`${key}: not in app/plan.json surfaces`)
  surface.name = page.title
  surface.purpose = page.description
}
write(planFile, readFileSync(planFile, 'utf8'), json(plan))

if (check) {
  if (stale.length) {
    console.error(`content check failed: run \`pnpm content\`; out of date:\n${stale.map((f) => `  ${f}`).join('\n')}`)
    process.exit(1)
  }
  console.log(`content check: ${pwpack.app.surfaceOrder.length} receipts match content/`)
} else {
  console.log(stale.length ? `updated:\n${stale.map((f) => `  ${f}`).join('\n')}` : 'receipts already match content/')
}
