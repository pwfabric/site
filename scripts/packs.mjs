/**
 * Installs the packs the app pins (site/pwpack.json packs[]) from the copies
 * kept in vendor/: `vendor/<name>-<version>.pwpack`, checked against the
 * committed `vendor/<name>-<version>.pwpack.sha256`, then `pwf add`, which
 * caches it in site/.pwf/packs/ and checks the pin. A pack already cached is
 * left as it is. Fails when the pin in pwpack.json changes (the archive is not
 * the build the app pinned).
 *
 * The vendored foundation 3.7.2 is the last Apache-2.0 release of that pack;
 * its LICENSE and NOTICE travel inside the archive (vendor/README.md).
 *
 * Dependency-free (Node 22: crypto), no network.
 */

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const APP = join(ROOT, 'site')
const VENDOR = join(ROOT, 'vendor')
const manifest = () => readFileSync(join(APP, 'pwpack.json'), 'utf8')
const before = manifest()

for (const { id, version } of JSON.parse(before).packs) {
  if (existsSync(join(APP, '.pwf/packs', `${id}@${version}`))) {
    console.log(`${id}@${version}: cached`)
    continue
  }
  const name = id.split('/').pop() // @pwpack/foundation → foundation
  const file = join(VENDOR, `${name}-${version}.pwpack`)
  if (!existsSync(file)) throw new Error(`${id}@${version}: no ${file} (the app pins a pack vendor/ does not carry)`)
  const expected = readFileSync(`${file}.sha256`, 'utf8').trim().split(/\s+/)[0]
  const actual = createHash('sha256').update(readFileSync(file)).digest('hex')
  if (actual !== expected) throw new Error(`${file}: sha256 ${actual}, vendor/ says ${expected}`)
  execFileSync('pwf', ['add', file, '--dir', APP], { stdio: 'inherit', shell: process.platform === 'win32' })
}

if (manifest() !== before) {
  console.error('packs: pwpack.json changed: a vendored archive is not the build the app pins (see `git diff site/pwpack.json`)')
  process.exit(1)
}
