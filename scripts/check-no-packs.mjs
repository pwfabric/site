/**
 * Fails when the site depends on a pack it may not, or commits one.
 *
 * pwfabric.com is an Apache-2.0 site in a public repository: it stands on
 * open packs only, the ones packs.lock.json lists (the foundation, which
 * ships with pwf; scripts/packs.mjs installs it). So:
 *
 *   - site/pwpack.json requires and pins no pack outside packs.lock.json
 *     (a proprietary pack such as @pwpack/phiwebs/* never gets in);
 *   - no pack archive, pack cache or copied pack licence is tracked by git:
 *     the archive comes with the pinned @pwfabric/cli, so the repository
 *     keeps no copy of it.
 *
 * Dependency-free (Node 22).
 */

import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const readJson = (file) => JSON.parse(readFileSync(join(ROOT, file), 'utf8'))
const open = new Set(Object.keys(readJson('packs.lock.json').packs))
const app = readJson('site/pwpack.json')
const problems = []

for (const { id } of [...(app.requires ?? []), ...(app.packs ?? [])]) {
  if (!open.has(id)) problems.push(`site/pwpack.json depends on ${id}, which packs.lock.json does not list as an open pack`)
}

const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' })
  .split('\0')
  .filter(Boolean)
for (const path of tracked) {
  if (
    /\.pwpack(\.sha256)?$/i.test(path) || // an archive, or its checksum beside it
    /(^|\/)\.pwf\/packs\//.test(path) || // an unpacked pack in a project's cache
    /(^|\/)LICENSES\//.test(path) // the pack licences a build copies
  ) {
    problems.push(`${path} is tracked: packs are installed from pwf (scripts/packs.mjs), never committed`)
  }
}

if (problems.length) {
  console.error('check-no-packs:')
  for (const p of problems) console.error(`  ${p}`)
  process.exit(1)
}
console.log(`check-no-packs: ${tracked.length} tracked files; the app depends on ${[...open].join(', ')} only, no pack archive or cache`)
