/**
 * Draws the site's diagrams as SVG into site/media/ (then `pwf media add`
 * records each one in site/media/provenance.json):
 *
 *   architecture-flow.svg        pwpack and pwapp → the engine → where an app runs (wide)
 *   architecture-flow-narrow.svg the same, stacked, for a phone
 *   architecture-stack.svg       the layers, from the built app down to where it runs
 *   architecture-stack-narrow.svg the layers alone, for a phone
 *
 *   node scripts/diagrams.mjs
 *
 * Every word in them is something the engine ships today. Dependency-free.
 */

import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const MEDIA = fileURLToPath(new URL('../site/media/', import.meta.url))

const NAVY = '#0A1B5D'
const BLUE = '#0069FF'
const CYAN = '#00B8D9'
const MUTED = '#475569'
const LINE = '#C9D8F2'
const FONT = "Manrope, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const text = (x, y, s, { size = 14, weight = 500, fill = NAVY, anchor = 'start', mono = false } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${mono ? ` font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"` : ''}>${esc(s)}</text>`

// 24×24 line icons, drawn at (x, y) with a scale.
const ICONS = {
  cube: '<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>',
  layers: '<path d="M12 2 2 7l10 5 10-5z"/><path d="M2 12l10 5 10-5M2 17l10 5 10-5"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
  server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>',
  layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
  monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5a5 5 0 0 1 6 5"/>',
  share: '<circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8.7 10.6l6.6-3.2M8.7 13.4l6.6 3.2"/>',
  sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
}
const icon = (name, x, y, { size = 24, color = BLUE } = {}) =>
  `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</g>`

/** The "In development" pill: what is being built, not what ships today. */
const DEV = 'In development'
const pill = (x, y, size = 11) => {
  const w = Math.round(size * 8.2)
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${size + 9}" rx="${(size + 9) / 2}" fill="#FFF4E0" stroke="#F0B44C"/>${text(x + w / 2, y + size + 2.5, DEV, { size, weight: 700, fill: '#8A5300', anchor: 'middle' })}</g>`
}

const symbol = (x, y, size) =>
  `<g transform="translate(${x} ${y}) scale(${size / 300})"><path fill="${NAVY}" d="M0 143 Q0 95 48 95 H139 Q98 95 98 139 V260 Q98 300 58 300 H39 Q0 300 0 261 Z"/><path fill="${BLUE}" d="M98 95 V42 Q98 0 140 0 H202 V95 Z"/><path fill="#00E6FF" d="M202 0 H258 Q300 0 300 42 V95 H202 Z"/><path fill="#084BFF" d="M202 95 H300 V152 Q300 195 257 195 H139 Q202 195 202 151 Z"/></g>`

const defs = `<defs>
<linearGradient id="card" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EEF4FF"/></linearGradient>
<linearGradient id="cyan" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2FDFF"/><stop offset="1" stop-color="#DDF7FC"/></linearGradient>
<linearGradient id="engine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E3EEFF"/></linearGradient>
<linearGradient id="blue" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0055D9"/><stop offset="1" stop-color="#2F86FF"/></linearGradient>
<filter id="shadow" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#0A1B5D" flood-opacity="0.10"/></filter>
<marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="${BLUE}"/></marker>
</defs>`

const svg = (w, h, label, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}" font-family="${FONT}"><title>${esc(label)}</title>${defs}${body}</svg>\n`

const box = (x, y, w, h, fill = 'url(#card)', stroke = LINE, r = 14) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" filter="url(#shadow)"/>`
const path = (d) => `<path d="${d}" fill="none" stroke="${BLUE}" stroke-width="2" marker-end="url(#arrow)"/>`

const INPUTS = [
  { icon: 'layers', title: 'pwpack', line: 'The source: pages, plan, definitions,', line2: 'packs pinned by content hash', fill: 'url(#cyan)', color: CYAN },
  { icon: 'cube', title: 'pwapp', line: 'The built app: your pages, compiled', line2: 'blocks and a copy of the runner', fill: 'url(#card)', color: BLUE },
]
const TARGETS = [
  { icon: 'globe', title: 'Any static host', sub: 'pwf build' },
  { icon: 'server', title: 'Your own machine', sub: 'pwf run' },
  { icon: 'layout', title: 'A page you already have', sub: 'mountApp, runner/embed' },
  { icon: 'sparkles', title: 'AI coding tools', sub: 'pwf mcp' },
  { icon: 'monitor', title: 'Desktop', dev: true },
  { icon: 'phone', title: 'Mobile', dev: true },
  { icon: 'users', title: 'Teams', dev: true },
  { icon: 'share', title: 'SharePoint', dev: true },
]
const ENGINE_LINE = 'Execute · Compose · Extend · Evolve'
const target = (t, x, y, w, h, sizes) => {
  let b = t.dev
    ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#FFFFFF" fill-opacity="0.7" stroke="${LINE}" stroke-width="1.5" stroke-dasharray="5 4"/>`
    : box(x, y, w, h, 'url(#card)', LINE, 12)
  b += icon(t.icon, x + 18, y + (h - sizes.icon) / 2, { size: sizes.icon, color: t.dev ? MUTED : BLUE })
  const tx = x + 30 + sizes.icon
  if (t.dev) {
    b += text(tx, y + h / 2 + 6, t.title, { size: sizes.title, weight: 700 })
    b += pill(x + w - Math.round(sizes.pill * 8.2) - 14, y + (h - sizes.pill - 9) / 2, sizes.pill)
  } else {
    b += text(tx, y + h / 2 - 3, t.title, { size: sizes.title, weight: 700 })
    b += text(tx, y + h / 2 + 15, t.sub, { size: sizes.sub, fill: MUTED, mono: true })
  }
  return b
}
const FLOW_LABEL =
  'The PWFabric engine reads an app source (pwpack) and a built app (pwapp); the app runs on any static host, under pwf run, inside a page you already have, and AI coding tools reach it through pwf mcp. Desktop, Mobile, Teams and SharePoint targets are in development.'

function flowWide() {
  const W = 1200
  const H = 600
  const MID = H / 2
  let b = ''
  INPUTS.forEach((it, i) => {
    const y = MID - 150 + i * 160
    b += box(20, y, 370, 120, it.fill)
    b += icon(it.icon, 44, y + 36, { size: 40, color: it.color })
    b += text(104, y + 50, it.title, { size: 24, weight: 700 })
    b += text(104, y + 76, it.line, { size: 14, fill: MUTED })
    b += text(104, y + 95, it.line2, { size: 14, fill: MUTED })
    b += path(`M390 ${y + 60} H430 Q445 ${y + 60} 445 ${i === 0 ? y + 75 : y + 45} V${MID} H470`)
  })
  b += box(475, MID - 65, 330, 130, 'url(#engine)', '#7FB0FF', 18)
  b += symbol(505, MID - 32, 46)
  b += text(565, MID + 2, 'PWFabric engine', { size: 28, weight: 800 })
  b += text(640, MID + 40, ENGINE_LINE, { size: 15, fill: MUTED, anchor: 'middle' })
  b += `<path d="M805 ${MID} H840" fill="none" stroke="${BLUE}" stroke-width="2"/>`
  const step = 70
  const top = MID - (TARGETS.length * step - 14) / 2
  TARGETS.forEach((t, i) => {
    const y = top + i * step
    b += path(`M840 ${MID} V${y + 28} H868`)
    b += target(t, 875, y, 305, 56, { icon: 26, title: 16, sub: 12, pill: 11 })
  })
  return svg(W, H, FLOW_LABEL, b)
}

function flowNarrow() {
  const W = 360
  let y = 10
  let b = ''
  INPUTS.forEach((it) => {
    b += box(10, y, 340, 96, it.fill)
    b += icon(it.icon, 28, y + 26, { size: 34, color: it.color })
    b += text(78, y + 38, it.title, { size: 20, weight: 700 })
    b += text(78, y + 60, it.line, { size: 12, fill: MUTED })
    b += text(78, y + 77, it.line2, { size: 12, fill: MUTED })
    y += 108
  })
  b += path(`M180 ${y - 10} V${y + 22}`)
  y += 30
  b += box(10, y, 340, 110, 'url(#engine)', '#7FB0FF', 18)
  b += symbol(32, y + 28, 40)
  b += text(84, y + 56, 'PWFabric engine', { size: 22, weight: 800 })
  b += text(180, y + 90, ENGINE_LINE, { size: 13, fill: MUTED, anchor: 'middle' })
  y += 110
  b += path(`M180 ${y} V${y + 32}`)
  y += 42
  TARGETS.forEach((t) => {
    b += target(t, 10, y, 340, 58, { icon: 26, title: 16, sub: 12, pill: 11 })
    y += 68
  })
  return svg(W, y + 10, FLOW_LABEL, b)
}

function stack(narrow = false) {
  const W = narrow ? 430 : 720
  const H = narrow ? 450 : 440
  const layers = [
    { name: 'pwapp', icon: 'cube', note: 'The built app: pages, compiled blocks, the runner' },
    { name: 'pwpack', icon: 'layers', note: 'The source: pages, plan, definitions, packs' },
    { name: 'PWFabric engine', engine: true, note: 'contracts, core, runtime, runner, compiler and pack' },
    { name: 'Runtime · Runner · Compiler', note: 'Render blocks, run the app, compile block source' },
    { targets: true, note: 'Static host, pwf run, your page, pwf mcp', dev: 'Desktop, Mobile, Teams, SharePoint' },
  ]
  let b = ''
  const slab = (y, fill, stroke) =>
    `<path d="M70 ${y} H360 L390 ${y + 22} L360 ${y + 50} H70 L40 ${y + 28} Z" fill="${fill}" stroke="${stroke}" stroke-width="1.5" filter="url(#shadow)"/>`
  layers.forEach((l, i) => {
    const y = 20 + i * 78
    const cy = y + 26
    if (l.engine) b += slab(y, 'url(#blue)', '#0055D9')
    else if (i === 1) b += slab(y, 'url(#cyan)', '#A8E6F2')
    else b += slab(y, 'url(#card)', LINE)
    if (l.icon) b += icon(l.icon, 96, cy - 14, { size: 28, color: i === 1 ? CYAN : BLUE })
    if (l.engine) {
      b += `<g transform="translate(86 ${cy - 15})"><rect width="30" height="30" rx="7" fill="#FFFFFF"/>${symbol(4, 4, 22).replace('<g ', '<g ')}</g>`
      b += text(128, cy + 7, l.name, { size: 20, weight: 800, fill: '#FFFFFF' })
    } else if (l.targets) {
      ;['globe', 'server', 'layout', 'sparkles'].forEach((n, k) => (b += icon(n, 78 + k * 36, cy - 11, { size: 22 })))
      b += `<path d="M222 ${cy - 12} V${cy + 12}" stroke="${LINE}" stroke-width="1.5"/>`
      ;['monitor', 'phone', 'users', 'share'].forEach((n, k) => (b += `<g opacity="0.55">${icon(n, 234 + k * 34, cy - 11, { size: 22, color: MUTED })}</g>`))
    } else if (l.icon) b += text(140, cy + 7, l.name, { size: 20, weight: 700 })
    else b += text(215, cy + 6, l.name, { size: 15, weight: 700, anchor: 'middle' })
    if (narrow) {
      if (l.dev) b += pill(256, cy + 32)
      return
    }
    const cut = l.note.length > 40 ? l.note.lastIndexOf(' ', 40) : l.note.length
    b += `<path d="M392 ${cy} H440" stroke="${BLUE}" stroke-width="1.5"/><circle cx="444" cy="${cy}" r="4" fill="${BLUE}"/>`
    b += text(458, cy + (cut < l.note.length ? -3 : 5), l.note.slice(0, cut), { size: 13, fill: NAVY })
    if (cut < l.note.length) b += text(458, cy + 15, l.note.slice(cut + 1), { size: 13, fill: NAVY })
    if (l.dev) {
      b += text(458, cy + 26, l.dev, { size: 12, fill: MUTED })
      b += pill(458, cy + 34, 10)
    }
  })
  return svg(
    W,
    H,
    'The layers of PWFabric: the built app (pwapp) and its source (pwpack) on the engine; the runtime, runner and compiler; and where an app runs: a static host, pwf run, a page you already have, and AI coding tools through pwf mcp.',
    b,
  )
}

for (const [file, draw] of [
  ['architecture-flow.svg', flowWide],
  ['architecture-flow-narrow.svg', flowNarrow],
  ['architecture-stack.svg', () => stack()],
  ['architecture-stack-narrow.svg', () => stack(true)],
]) {
  writeFileSync(join(MEDIA, file), draw())
  console.log(`wrote site/media/${file}`)
}
