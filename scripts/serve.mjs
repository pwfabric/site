/**
 * Serves out/ the way GitHub Pages serves a static site, to look at the build
 * before it is deployed:
 *
 *   /faq        → out/faq          if that file exists
 *               → out/faq.html     else, when it exists (200, no redirect)
 *               → 301 to /faq/     else, when out/faq/index.html exists
 *   /faq/       → out/faq/index.html
 *   anything else → out/404.html with status 404
 *
 *   node scripts/serve.mjs [--port 4711] [--dir out]
 *
 * Dependency-free; for local use only (it binds 127.0.0.1).
 */

import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const arg = (name, fallback) => {
  const i = process.argv.indexOf(name)
  return i > 0 ? process.argv[i + 1] : fallback
}
const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)), arg('--dir', 'out'))
const PORT = Number(arg('--port', '4711'))

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
}

const isFile = (path) => existsSync(path) && statSync(path).isFile()

createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost')
  const path = decodeURIComponent(url.pathname)
  const target = normalize(join(ROOT, path))
  if (!target.startsWith(ROOT)) {
    res.writeHead(400).end()
    return
  }
  const send = (file, status = 200) => {
    res.writeHead(status, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache' })
    res.end(readFileSync(file))
  }
  if (path.endsWith('/')) {
    if (isFile(join(target, 'index.html'))) return send(join(target, 'index.html'))
  } else if (isFile(target)) {
    return send(target)
  } else if (isFile(`${target}.html`)) {
    return send(`${target}.html`)
  } else if (isFile(join(target, 'index.html'))) {
    res.writeHead(301, { location: `${path}/${url.search}` }).end()
    return
  }
  send(join(ROOT, '404.html'), 404)
}).listen(PORT, '127.0.0.1', () => console.log(`serving ${ROOT} at http://127.0.0.1:${PORT} (GitHub Pages rules)`))
