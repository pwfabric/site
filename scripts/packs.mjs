/**
 * Installs the packs the app pins (site/pwpack.json packs[]) from their
 * GitHub releases at https://github.com/pwfabric/packs/releases: downloads
 * `<name>-<version>.pwpack`, checks it against the release's `.sha256`, and
 * runs `pwf add` on it, which caches it in site/.pwf/packs/ and checks the
 * pin. A pack already cached is left as it is. Fails when the pin in
 * pwpack.json changes (the release is not the build the app pinned).
 *
 * Dependency-free (Node 22: fetch, crypto).
 */

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const APP = join(ROOT, 'site')
const RELEASES = 'https://github.com/pwfabric/packs/releases/download'
const manifest = () => readFileSync(join(APP, 'pwpack.json'), 'utf8')
const before = manifest()

for (const { id, version } of JSON.parse(before).packs) {
  if (existsSync(join(APP, '.pwf/packs', `${id}@${version}`))) {
    console.log(`${id}@${version}: cached`)
    continue
  }
  const name = id.split('/').pop() // @pwpack/foundation → foundation
  const file = `${name}-${version}.pwpack`
  const base = `${RELEASES}/${encodeURIComponent(`${name}@${version}`)}`
  const get = async (url) => {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`${url}: ${res.status} ${res.statusText}`)
    return Buffer.from(await res.arrayBuffer())
  }
  const archive = await get(`${base}/${file}`)
  const expected = (await get(`${base}/${file}.sha256`)).toString('utf8').trim().split(/\s+/)[0]
  const actual = createHash('sha256').update(archive).digest('hex')
  if (actual !== expected) throw new Error(`${file}: sha256 ${actual}, the release says ${expected}`)
  const dir = join(tmpdir(), `pwfabric-site-packs-${process.pid}`)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, file), archive)
  execFileSync('pwf', ['add', join(dir, file), '--dir', APP], { stdio: 'inherit', shell: process.platform === 'win32' })
}

if (manifest() !== before) {
  console.error('packs: pwpack.json changed: a release is not the build the app pins (see `git diff site/pwpack.json`)')
  process.exit(1)
}
