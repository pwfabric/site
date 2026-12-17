/**
 * Installs the pack the app pins (site/pwpack.json packs[]): the foundation.
 *
 * The foundation (`@pwpack/foundation`, Apache-2.0) is open and ships with
 * pwf: the pinned `@pwfabric/cli` carries it as
 * `foundation/foundation.pwpack`. No download and no token: this script takes
 * that archive, checks it against the sha256 packs.lock.json pins and
 * `pwf add`s it, which caches it in site/.pwf/packs/ and checks the pin.
 *
 *   node scripts/packs.mjs
 *
 * The site stands on open packs only (it is an Apache-2.0 site, public);
 * packs.lock.json lists them and `pnpm check:packs` refuses a pin outside it.
 *
 * A pack already cached is left as it is. Fails when pwpack.json and
 * packs.lock.json disagree on a version, when the sha256 differs (a new
 * @pwfabric/cli carries another foundation build: update the lock), or when
 * `pwf add` changes the pin in pwpack.json (the archive is not the build the
 * app pins). The file is put back as it was afterwards, so pwpack.json is
 * never changed by this script (pwf 5.0 keeps a requires range the installed
 * version satisfies; an older pwf widened it to ^<major>.0.0).
 *
 * Dependency-free (Node 22).
 */

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const APP = join(ROOT, 'site')
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const lock = readJson(join(ROOT, 'packs.lock.json'))

// The package exports no package.json; its entry is dist/index.js, beside bin.js.
const CLI_DIST = dirname(createRequire(import.meta.url).resolve('@pwfabric/cli'))
const PWF = join(CLI_DIST, 'bin.js')
/** Where each open pack's archive is, in the pinned @pwfabric/cli. */
const ARCHIVES = { '@pwpack/foundation': join(CLI_DIST, '..', 'foundation', 'foundation.pwpack') }

/** Each pinned pack with its archive and expected sha256. */
function pinned() {
  return readJson(join(APP, 'pwpack.json')).packs.map(({ id, version }) => {
    const entry = lock.packs[id]
    if (!entry) throw new Error(`packs: ${id} is pinned in site/pwpack.json but not in packs.lock.json`)
    if (entry.version !== version) {
      throw new Error(`packs: site/pwpack.json pins ${id}@${version}, packs.lock.json ${entry.version}`)
    }
    const path = ARCHIVES[id]
    if (!path) throw new Error(`packs: ${id}: no archive ships with pwf for it`)
    return { id, version, path, sha256: entry.sha256 }
  })
}

const cached = ({ id, version }) => existsSync(join(APP, '.pwf/packs', `${id}@${version}`))

function verify(path, expected) {
  if (!existsSync(path)) throw new Error(`packs: ${path} is missing: run \`pnpm install\` first`)
  const actual = createHash('sha256').update(readFileSync(path)).digest('hex')
  if (actual !== expected) throw new Error(`packs: ${path}: sha256 ${actual}, packs.lock.json pins ${expected}`)
}

const pinsOf = (text) => JSON.stringify(JSON.parse(text).packs)
const file = join(APP, 'pwpack.json')
const before = readFileSync(file, 'utf8')
for (const pack of pinned()) {
  if (cached(pack)) {
    console.log(`${pack.id}@${pack.version}: cached`)
    continue
  }
  verify(pack.path, pack.sha256)
  execFileSync(process.execPath, [PWF, 'add', pack.path, '--dir', APP], { stdio: 'inherit' })
}
const after = readFileSync(file, 'utf8')
if (after !== before) {
  if (pinsOf(after) !== pinsOf(before)) {
    console.error('packs: the pin in pwpack.json changed: an archive is not the build the app pins (see `git diff site/pwpack.json`)')
    process.exit(1)
  }
  writeFileSync(file, before)
}
