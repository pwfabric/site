/**
 * `llms.txt` and `llms-full.txt` from the pages' Markdown (content/), so the
 * files a language model reads are the Markdown people edit, code blocks and
 * tables as written.
 *
 *   llms.txt       the llmstxt.org format: a title, a summary, the files an
 *                  agent starts from (public/AGENTS.md, public/ai/), then a
 *                  link to every page with its description, then the PhiWebs
 *                  sites
 *   llms-full.txt  every page's Markdown in site order, each under its URL
 *
 * Site order is the app's page order (site/pwpack.json app.surfaceOrder);
 * a page's URL is the address the engine gives it (`/<page>/`).
 * Links are absolute on https://pwfabric.com, the only domain the site is
 * served from. Used by scripts/pages.mjs; dependency-free.
 */

import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ORIGIN = 'https://pwfabric.com'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const CONTENT = join(ROOT, 'content')

/** `title` and `description` from a page's frontmatter, and the Markdown after it. */
function readPage(file) {
  const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(text)
  const front = {}
  if (match) {
    for (const line of match[1].split('\n')) {
      const kv = /^(\w+):\s*(.*)$/.exec(line)
      if (kv) front[kv[1]] = kv[2].replace(/^(['"])(.*)\1$/, '$2')
    }
  }
  return { title: front.title, description: front.description, body: match ? text.slice(match[0].length) : text }
}

/** Every page in site order: `{ key, route, url, title, description, body }`. */
export function pages() {
  const order = JSON.parse(readFileSync(join(ROOT, 'site/pwpack.json'), 'utf8')).app.surfaceOrder
  return order.map((key) => {
    const route = key === 'home' ? '' : key
    const rel = key === 'home' ? 'index.md' : existsSync(join(CONTENT, key, 'index.md')) ? `${key}/index.md` : `${key}.md`
    const page = readPage(join(CONTENT, rel))
    if (!page.title) throw new Error(`llms: content/${rel} has no title in its frontmatter`)
    return { key, route, url: `${ORIGIN}/${route ? `${route}/` : ''}`, ...page }
  })
}

/** Site-relative Markdown links made absolute, so a page read alone still points somewhere. */
function absolutise(markdown) {
  return markdown.replace(/\]\((\/[^)\s]*)\)/g, (_, path) => `](${ORIGIN}${path === '/' ? '/' : path})`)
}

const SUMMARY = `PWFabric is an engine for web apps. An app is a folder of JSON documents — pages that place blocks, a plan, definitions — standing on packs of blocks, themes and capabilities; the engine validates it, renders it, builds it into a static site and packs it into a deterministic .pwpack archive. The engine ships as the @pwfabric/* packages; the pwf command line is @pwfabric/cli, with a local MCP server for AI coding tools (pwf mcp). This site documents PWFabric 5.5, the current release (5.5.0): a pwpack.json declares "formatVersion": "1.3" and "runtime": "5" (no engines field), events are named <namespace>:<name> (block:click), repeat on any block replaces the repeater block, @pwfabric/embed and @pwfabric/authoring are removed, and a pinned pack builds only when it matches its pin (a build operator narrows trust with PWF_TRUSTED_PACKS); see https://pwfabric.com/upgrading-to-5/. Releases are published on the npm public registry and install with no token: npm install -g @pwfabric/cli installs 5.5.0; the stable line before it was 4.4.0. Licensing: the interface and tools (@pwfabric/contracts, pack, cli) and the foundation pack (@pwpack/foundation 4.4.3) are open source under Apache-2.0; the engine packages (core, runtime, runner, compiler) are source-available under the Business Source License 1.1: from 3.15.0 on, production use is permitted to an individual for their own non-commercial purposes, any other production use needs a commercial licence (licensing@phimajor.com), and offering PWFabric itself as a hosted service is not permitted; releases up to 3.14.3 keep their broader grant (see https://pwfabric.com/licence/). The foundation pack ships inside @pwfabric/cli: pwf create stands a new app on it with no sign-in and no network. PWFabric was built for PhiWebs (https://phiwebs.com), which hosts and publishes PWFabric apps and sells proprietary packs (@pwpack/phiwebs/...) in its Market; nothing in the engine needs it.`

/**
 * What an agent reads first to build an app with no account: files of
 * public/, written for agents, not pages of the site.
 */
export const FIRST_APP = [
  { title: 'Agent instructions', url: `${ORIGIN}/AGENTS.md`, description: 'the workflow from create to delivery; start here' },
  { title: 'pwf for agents', url: `${ORIGIN}/ai/cli.md`, description: 'the commands to create, validate, build, package and run, on one short page' },
  { title: 'Trip guide example', url: `${ORIGIN}/ai/examples/trip-guide.md`, description: 'a list with search and a filter, its data in the page; personal use' },
  { title: 'Team directory example', url: `${ORIGIN}/ai/examples/team-directory.md`, description: 'the same pattern for use at work' },
]

/** The other PhiWebs sites: the only links of llms.txt that leave pwfabric.com. */
export const ECOSYSTEM = [
  { title: 'PhiWebs', url: 'https://phiwebs.com/', description: 'Studio, Guide and enterprise options' },
  { title: 'PhiWebs Market', url: 'https://market.phiwebs.com/', description: 'apps and packs' },
  { title: 'Plans and licensing', url: 'https://market.phiwebs.com/plans/', description: 'current membership and commercial terms' },
]

const links = (items) => items.map((i) => `- [${i.title}](${i.url}): ${i.description}`)

export function llmsTxt(list) {
  const groups = new Map()
  for (const p of list) {
    const top = p.route.includes('/') ? p.route.split('/')[0] : ''
    const name = top ? (list.find((q) => q.route === top)?.title ?? top) : ''
    if (!groups.has(name)) groups.set(name, [])
    groups.get(name).push(p)
  }
  const lines = ['# PWFabric', '', `> ${SUMMARY}`, '']
  lines.push('## Build a first app', '', 'No account, key or sign-up is needed for these.', '', ...links(FIRST_APP), '')
  for (const [name, items] of groups) {
    lines.push(`## ${name || 'Docs'}`, '')
    for (const p of items) {
      lines.push(`- [${p.title}](${p.url})${p.description ? `: ${p.description}` : ''}`)
      // The MCP server is what an AI coding tool comes for: link its section directly.
      if (/^## `pwf mcp`$/m.test(p.body)) {
        lines.push(`- [pwf mcp](${p.url}#pwf-mcp): the local MCP server for any MCP client (Claude Code, Cursor, VS Code, Gemini CLI, …), its tools, and the configuration to paste`)
      }
    }
    lines.push('')
  }
  lines.push('## PhiWebs ecosystem', '', ...links(ECOSYSTEM), '')
  lines.push('## Optional', '', `- [Full text](${ORIGIN}/llms-full.txt): every page above in one file, in this order`, '')
  return lines.join('\n')
}

export function llmsFullTxt(list) {
  const parts = [`# PWFabric — the full documentation`, '', `> ${SUMMARY}`, '']
  for (const p of list) {
    parts.push(`# ${p.url}`, '', `Title: ${p.title}`, ...(p.description ? [`Description: ${p.description}`] : []), '', absolutise(p.body).trim(), '')
  }
  return parts.join('\n')
}
