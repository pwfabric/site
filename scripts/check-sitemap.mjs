/** Every URL in out/sitemap.xml must have its page in out/, at its address and at its old one. */

import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const out = fileURLToPath(new URL('../out/', import.meta.url))
const urls = [...readFileSync(out + 'sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
const missing = urls.filter((u) => {
  const path = new URL(u).pathname
  // `/` → index.html, `/faq/` → faq/index.html; the old address `/faq` → faq.html.
  const page = `${path.slice(1)}index.html`
  return !existsSync(out + page) || (path !== '/' && !existsSync(out + `${path.slice(1, -1)}.html`))
})
if (!urls.length || missing.length) {
  console.error('sitemap check failed:', urls.length ? missing : 'no URLs')
  process.exit(1)
}
console.log(`sitemap check: ${urls.length} URLs, all present in out/`)
