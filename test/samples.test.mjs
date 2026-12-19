/**
 * The documentation's code samples are judged by the engine they document.
 *
 * Every ```json block in content/ must parse. Then each sample is read for
 * what it is and checked by the 5.0 contracts (`@pwfabric/contracts`,
 * resolved through the pinned `@pwfabric/cli`, so the site judges its words
 * with the engine it builds with):
 *
 *   - a pwpack.json (`formatVersion` / `runtime` / `requires` / `packs`):
 *     its identity schema, format 1.3 or a later 1.x, runtime "5", no
 *     `engines`;
 *   - a block manifest (`kind: "block"`): the block manifest schema, and its
 *     `definition.events` named `<namespace>:<name>`;
 *   - a page (`blocks`), a block (`type` with `props` / `children`) and a
 *     behaviour (`event` with `actions`): the surface schemas; every event
 *     `<namespace>:<name>`; every placed block type one the foundation the
 *     site pins carries, one of the site's own, or one the same page writes
 *     (a manifest sample with that id); on a foundation block, only the
 *     props its manifest declares; and, as `pwf validate` judges a page
 *     (`@pwfabric/pack` `checkBlockIds`), a `repeat` that is an expression
 *     (`BLOCK_REPEAT_INVALID`) and block ids unique within the sample.
 *
 * What a sample shows as it was before 5.0 is not judged: the pages that
 * upgrade from 2.x, 3.x and 4.x, and on any page a sample whose paragraph
 * above it starts with "Before". A sample that is not a whole document (a
 * fragment) is judged for what it holds.
 */

import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, relative } from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const CONTENT = join(ROOT, 'content')
const HISTORICAL = new Set(['upgrading-to-3.md', 'upgrading-to-3-5.md', 'upgrading-to-4.md'])
const EVENT = /^[a-z][a-z0-9-]*:[a-z][a-zA-Z0-9-]*$/

// The contracts of the engine the site builds with: a dependency of the pinned CLI.
const cliRequire = createRequire(createRequire(join(ROOT, 'package.json')).resolve('@pwfabric/cli/package.json'))
const schemas = await import(pathToFileURL(cliRequire.resolve('@pwfabric/contracts/schemas')).href)
// The page checks of the same engine: BLOCK_REPEAT_INVALID and BLOCK_ID_DUPLICATE, as pwf validate reports them.
const { checkBlockIds } = await import(pathToFileURL(cliRequire.resolve('@pwfabric/pack')).href)

/** The foundation the site pins, as `pnpm packs` cached it: block type → declared prop names. */
function foundationBlocks() {
  const pin = JSON.parse(readFileSync(join(ROOT, 'site/pwpack.json'), 'utf8')).packs.find((p) => p.id === '@pwpack/foundation')
  const dir = join(ROOT, 'site/.pwf/packs/@pwpack', `foundation@${pin.version}`, 'atoms/blocks')
  assert.ok(existsSync(dir), `${relative(ROOT, dir)} is missing: run pnpm packs`)
  const types = new Map()
  for (const family of readdirSync(dir)) {
    if (!statSync(join(dir, family)).isDirectory()) continue
    for (const name of readdirSync(join(dir, family))) {
      const file = join(dir, family, name, 'manifest.json')
      if (!existsSync(file)) continue
      const manifest = JSON.parse(readFileSync(file, 'utf8'))
      types.set(name, new Set((manifest.definition?.props ?? []).map((p) => p.name)))
    }
  }
  return types
}

/** The site's own block types (site/atoms/blocks/<category>/<name>). */
function siteBlocks() {
  const dir = join(ROOT, 'site/atoms/blocks')
  return new Set(readdirSync(dir).flatMap((c) => (statSync(join(dir, c)).isDirectory() ? readdirSync(join(dir, c)) : [])))
}

/** Every Markdown file under content/, relative to it. */
function pages(dir = CONTENT) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? pages(path) : name.endsWith('.md') ? [relative(CONTENT, path).replace(/\\/g, '/')] : []
  })
}

/** The ```json blocks of a page, each with its line and the paragraph above it. */
export function jsonSamples(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const samples = []
  for (let i = 0; i < lines.length; i++) {
    const open = /^(\s*)```json\s*$/.exec(lines[i])
    if (!open) continue
    const start = i
    const body = []
    for (i++; i < lines.length && !/^\s*```\s*$/.test(lines[i]); i++) body.push(lines[i])
    let k = start - 1
    while (k >= 0 && lines[k].trim() === '') k--
    let p = k
    while (p > 0 && lines[p - 1].trim() !== '') p--
    samples.push({ line: start + 1, text: body.join('\n'), before: k >= 0 ? lines.slice(p, k + 1).join(' ').trim() : '' })
  }
  return samples
}

const issues = (result) => result.error.issues.map((x) => `${x.path.join('.') || '(root)'}: ${x.message}`).join('; ')

/** Every problem the 5.0 contracts and the pinned foundation find in one parsed sample. */
export function judge(value, { foundation, own, written }) {
  const problems = []
  // A page sample is judged whole; a lone placed block as a page of one block.
  const page = value && typeof value === 'object' && Array.isArray(value.blocks)
    ? value
    : value && typeof value === 'object' && typeof value.type === 'string' && typeof value.id === 'string' ? { blocks: [value] } : null
  if (page) for (const issue of checkBlockIds({ path: 'sample', receipt: page })) problems.push(`$: ${issue.code} ${issue.message}`)
  const visit = (node, path) => {
    if (Array.isArray(node)) return node.forEach((x, i) => visit(x, `${path}[${i}]`))
    if (!node || typeof node !== 'object') return
    // A pwpack.json.
    if ('formatVersion' in node || 'runtime' in node || ('id' in node && ('requires' in node || 'packs' in node) && !('type' in node))) {
      if ('engines' in node) problems.push(`${path}: pwpack.json declares engines (5.0 reads "runtime")`)
      if ('formatVersion' in node && !/^1\.(?:[3-9]|\d{2,})$/.test(String(node.formatVersion))) problems.push(`${path}: formatVersion ${node.formatVersion} (5.0 needs 1.3 or a later 1.x)`)
      if ('runtime' in node && !/^5(?:\.\d+)?$/.test(String(node.runtime))) problems.push(`${path}: runtime ${node.runtime} (5.0 reads "5")`)
      if ('id' in node && 'version' in node) {
        const parsed = schemas.safeParsePwpackIdentity(node)
        if (!parsed.ok) problems.push(`${path}: not a pwpack.json: ${parsed.issues.join('; ')}`)
      }
    }
    // A block manifest.
    if (node.kind === 'block' && node.definition) {
      const parsed = schemas.AtomFileManifestSchema.safeParse(node)
      if (!parsed.success) problems.push(`${path}: not a block manifest: ${issues(parsed)}`)
      for (const e of node.definition.events ?? []) if (!EVENT.test(e?.name)) problems.push(`${path}: event ${e?.name} is not <namespace>:<name>`)
    }
    // A behaviour.
    if (typeof node.event === 'string' && Array.isArray(node.actions)) {
      if (!EVENT.test(node.event)) problems.push(`${path}: event "${node.event}" is not <namespace>:<name>`)
      const parsed = schemas.surfaceBehaviorSchema.safeParse(node)
      if (!parsed.success) problems.push(`${path}: not a behaviour: ${issues(parsed)}`)
    }
    // A placed block.
    if (typeof node.type === 'string' && typeof node.id === 'string' && ('props' in node || 'children' in node || 'repeat' in node)) {
      const parsed = schemas.blockSnapshotSchema.safeParse(node)
      if (!parsed.success) problems.push(`${path}: not a placed block: ${issues(parsed)}`)
      const declared = foundation.get(node.type)
      if (!declared && !own.has(node.type) && !written.has(node.type)) problems.push(`${path}: block type "${node.type}" is not in the pinned foundation`)
      if (declared) {
        for (const prop of Object.keys(node.props ?? {})) {
          if (!declared.has(prop)) problems.push(`${path}: ${node.type} does not declare "${prop}"`)
        }
      }
    }
    for (const [key, child] of Object.entries(node)) visit(child, `${path}.${key}`)
  }
  visit(value, '$')
  return problems
}

describe('the documentation code samples', () => {
  const foundation = foundationBlocks()
  const own = siteBlocks()

  it('the pinned foundation is read (a positive control)', () => {
    assert.ok(foundation.get('navbar')?.has('drawerChildren'), 'navbar of the pinned foundation declares drawerChildren')
    assert.ok(!foundation.has('repeater'), 'the pinned foundation has no repeater')
  })

  it('a stale sample is caught (a negative control)', () => {
    const ctx = { foundation, own, written: new Set() }
    assert.match(judge({ id: 'nav', type: 'navbar', props: { showCTA: true } }, ctx).join('\n'), /does not declare "showCTA"/)
    assert.match(judge({ id: 'r', type: 'repeater', props: {} }, ctx).join('\n'), /"repeater" is not in the pinned foundation/)
    assert.match(judge({ id: 'b', event: 'block.click', actions: [] }, ctx).join('\n'), /not <namespace>:<name>/)
    assert.match(judge({ id: 'list', type: 'container', props: {}, repeat: [{ name: 'a' }] }, ctx).join('\n'), /BLOCK_REPEAT_INVALID/)
    assert.match(judge({ id: 'list', type: 'container', props: {}, repeat: '{{state.items}}' }, ctx).join('\n'), /BLOCK_REPEAT_INVALID.*no children/)
    assert.deepEqual(judge({ id: 'list', type: 'container', props: {}, repeat: '{{state.items}}', children: [{ id: 'row', type: 'container', props: {} }] }, ctx), [])
    assert.match(judge({ id: '@pwpack/x', version: '1.0.0', formatVersion: '1.1', engines: { pwfabric: '>=4' } }, ctx).join('\n'), /declares engines[\s\S]*formatVersion 1\.1/)
  })

  for (const page of pages()) {
    const markdown = readFileSync(join(CONTENT, page), 'utf8')
    const samples = jsonSamples(markdown)
    if (!samples.length) continue
    it(`${page}: every JSON sample parses${HISTORICAL.has(page) ? '' : ' and fits 5.0'}`, () => {
      const parsed = samples.map((s) => {
        try {
          return { ...s, value: JSON.parse(s.text) }
        } catch (error) {
          assert.fail(`content/${page}:${s.line}: the JSON sample does not parse: ${error.message}`)
        }
      })
      if (HISTORICAL.has(page)) return
      // Block types a page writes itself (a manifest sample) may be placed by its other samples.
      const written = new Set()
      for (const s of parsed) {
        ;(function collect(n) {
          if (Array.isArray(n)) return n.forEach(collect)
          if (!n || typeof n !== 'object') return
          if (n.kind === 'block' && typeof n.id === 'string') written.add(n.id.split('.').pop())
          Object.values(n).forEach(collect)
        })(s.value)
      }
      const problems = parsed
        .filter((s) => !/^Before\b/.test(s.before))
        .flatMap((s) => judge(s.value, { foundation, own, written }).map((p) => `content/${page}:${s.line}: ${p}`))
      assert.deepEqual(problems, [])
    })
  }
})
