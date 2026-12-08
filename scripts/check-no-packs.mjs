/**
 * Fails when a pack archive or a pack cache is tracked by git. The
 * first-party packs the site builds on are proprietary and may not be
 * redistributed: they are fetched at build time (scripts/packs.mjs), never
 * committed to this public repository.
 *
 * Dependency-free (Node 22).
 */

import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' })
  .split('\0')
  .filter(Boolean)

const forbidden = tracked.filter(
  (path) =>
    /\.pwpack(\.sha256)?$/i.test(path) || // an archive, or its checksum beside it
    /(^|\/)\.pwf\/packs\//.test(path) || // an unpacked pack in a project's cache
    /(^|\/)LICENSES\//.test(path), // the pack licences a build copies
)

if (forbidden.length) {
  console.error('check-no-packs: pack files are tracked; packs are fetched at build time, never committed:')
  for (const path of forbidden) console.error(`  ${path}`)
  process.exit(1)
}
console.log(`check-no-packs: ${tracked.length} tracked files, no pack archive or cache`)
