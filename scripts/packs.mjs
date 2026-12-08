/**
 * Installs the packs the app pins (site/pwpack.json packs[]).
 *
 * The first-party packs (foundation) are proprietary: they are never committed
 * here. Their archives are private GitHub releases, `<name>@<version>` of the
 * repository named in packs.lock.json, which also pins each archive's sha256.
 * Fetching needs a token that can read that repository; installing does not,
 * so the two are separate steps and CI hands the token to the first only:
 *
 *   node scripts/packs.mjs fetch <dir>    download each pinned archive into
 *                                         <dir> with `gh release download`
 *                                         (GH_TOKEN, or your gh login) and
 *                                         check its sha256
 *   node scripts/packs.mjs install <dir>  check each archive in <dir> against
 *                                         its sha256 again and `pwf add` it,
 *                                         which caches it in site/.pwf/packs/
 *                                         and checks the pin; no network
 *   node scripts/packs.mjs                both, through a temporary folder
 *
 * A pack already cached is left as it is. Fails when pwpack.json and
 * packs.lock.json disagree on a version, when a sha256 differs, or when
 * `pwf add` changes pwpack.json (the archive is not the build the app pins).
 *
 * Dependency-free (Node 22).
 */

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const APP = join(ROOT, 'site')
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const lock = readJson(join(ROOT, 'packs.lock.json'))
const win = process.platform === 'win32'

/** Each pinned pack with its archive's file name and expected sha256. */
function pinned() {
  return readJson(join(APP, 'pwpack.json')).packs.map(({ id, version }) => {
    const entry = lock.packs[id]
    if (!entry) throw new Error(`packs: ${id} is pinned in site/pwpack.json but not in packs.lock.json`)
    if (entry.version !== version) {
      throw new Error(`packs: site/pwpack.json pins ${id}@${version}, packs.lock.json ${entry.version}`)
    }
    const name = id.split('/').pop() // @pwpack/foundation → foundation
    return { id, version, name, file: `${name}-${version}.pwpack`, sha256: entry.sha256 }
  })
}

const cached = ({ id, version }) => existsSync(join(APP, '.pwf/packs', `${id}@${version}`))

function verify(path, expected) {
  const actual = createHash('sha256').update(readFileSync(path)).digest('hex')
  if (actual !== expected) throw new Error(`packs: ${path}: sha256 ${actual}, packs.lock.json pins ${expected}`)
}

function fetchPacks(dir) {
  mkdirSync(dir, { recursive: true })
  for (const pack of pinned()) {
    const path = join(dir, pack.file)
    if (existsSync(path)) {
      verify(path, pack.sha256)
      console.log(`${pack.file}: already in ${dir}`)
      continue
    }
    execFileSync(
      'gh',
      ['release', 'download', `${pack.name}@${pack.version}`, '--repo', lock.repository, '--pattern', pack.file, '--dir', dir],
      { stdio: 'inherit' },
    )
    verify(path, pack.sha256)
    console.log(`${pack.file}: downloaded, sha256 ${pack.sha256}`)
  }
}

function installPacks(dir) {
  const before = readFileSync(join(APP, 'pwpack.json'), 'utf8')
  for (const pack of pinned()) {
    if (cached(pack)) {
      console.log(`${pack.id}@${pack.version}: cached`)
      continue
    }
    const path = join(dir, pack.file)
    if (!existsSync(path)) throw new Error(`packs: ${path} is missing: run \`node scripts/packs.mjs fetch ${dir}\` first`)
    verify(path, pack.sha256)
    execFileSync('pwf', ['add', path, '--dir', APP], { stdio: 'inherit', shell: win })
  }
  if (readFileSync(join(APP, 'pwpack.json'), 'utf8') !== before) {
    console.error('packs: pwpack.json changed: an archive is not the build the app pins (see `git diff site/pwpack.json`)')
    process.exit(1)
  }
}

const [command, dirArg] = process.argv.slice(2)
if (command === 'fetch' || command === 'install') {
  if (!dirArg) throw new Error(`usage: node scripts/packs.mjs ${command} <dir>`)
  ;(command === 'fetch' ? fetchPacks : installPacks)(resolve(dirArg))
} else if (command === undefined) {
  if (pinned().every(cached)) {
    for (const pack of pinned()) console.log(`${pack.id}@${pack.version}: cached`)
  } else {
    const dir = mkdtempSync(join(tmpdir(), 'pwfabric-site-packs-'))
    try {
      fetchPacks(dir)
      installPacks(dir)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }
} else {
  throw new Error(`packs: unknown command ${command} (fetch <dir>, install <dir>, or none)`)
}
