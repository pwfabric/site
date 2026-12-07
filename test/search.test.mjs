import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import { htmlFiles, pageDocuments, pageUrl, SEARCH_SCRIPT, withSearch, writeSearch, writeSearchIndexes } from '../scripts/search.mjs'

const doc = (h1) =>
  `<html lang="en"><head><title>${h1}</title></head><body><div data-block-id="body" data-block-type="prose"><h1 id="t">${h1}</h1><p>Words.</p></div></body></html>`

/** An out/ folder as the build leaves it: two pages, a 404 and an engine folder. */
function fixture() {
  const out = mkdtempSync(join(tmpdir(), 'pwfabric-site-search-'))
  for (const d of [join('authoring', 'define-block'), 'assets', 'pwpack']) mkdirSync(join(out, d), { recursive: true })
  writeFileSync(join(out, 'index.html'), doc('Home'))
  writeFileSync(join(out, 'authoring', 'define-block', 'index.html'), doc('defineBlock()'))
  writeFileSync(join(out, '404.html'), '<html><body><p>Not found</p></body></html>')
  writeFileSync(join(out, 'assets', 'skip.html'), '<p>an engine asset, not a page</p>')
  return out
}
const LIST = [{ route: '' }, { route: 'authoring/define-block' }]

describe('the search step', () => {
  it('gives a page document the search script once, and leaves its policy as the engine wrote it', () => {
    const html = `<head><meta http-equiv="Content-Security-Policy" content="script-src 'self'" /></head><body><div id="root"></div></body>`
    const out = withSearch(html)
    assert.ok(out.includes(`content="script-src 'self'"`))
    assert.ok(out.includes(`${SEARCH_SCRIPT}\n</body>`))
    assert.equal(withSearch(out), out)
    assert.throws(() => withSearch('<p>no body</p>'), /no <\/body>/)
  })

  it('serves the home page at / and every other page at /<route>/', () => {
    assert.equal(pageUrl(''), '/')
    assert.equal(pageUrl('self-host/envelope'), '/self-host/envelope/')
  })

  it('reads each page document in reading order and writes one index per language', () => {
    const out = fixture()
    const pages = pageDocuments(out, LIST)
    assert.deepEqual(
      pages.map((p) => p.url),
      ['/', '/authoring/define-block/'],
    )
    const [written] = writeSearchIndexes(out, pages)
    assert.equal(written.file, 'search/en.json')
    assert.equal(written.pages, 2)
    assert.equal(written.sections, 2)
    assert.deepEqual(JSON.parse(readFileSync(join(out, 'search', 'en.json'), 'utf8')).pages, [
      ['/', 'Home'],
      ['/authoring/define-block/', 'defineBlock()'],
    ])
    assert.throws(() => pageDocuments(out, [{ route: 'gone' }]), /gone has no document/)
  })

  it('runs the whole step: the index, search.js, and the script in every page document but the engine folders', () => {
    const out = fixture()
    assert.deepEqual(htmlFiles(out), ['404.html', 'authoring/define-block/index.html', 'index.html'])
    const [index] = writeSearch(out, LIST)
    assert.equal(index.pages, 2)
    for (const f of htmlFiles(out)) assert.ok(readFileSync(join(out, f), 'utf8').includes(SEARCH_SCRIPT), f)
    assert.ok(!readFileSync(join(out, 'assets', 'skip.html'), 'utf8').includes(SEARCH_SCRIPT))
    assert.equal(readFileSync(join(out, 'search.js'), 'utf8'), readFileSync(new URL('../scripts/search-client.js', import.meta.url), 'utf8'))
  })

  it('stops when no page has an article', () => {
    const out = fixture()
    writeFileSync(join(out, 'index.html'), '<html lang="en"><body><main>no article</main></body></html>')
    writeFileSync(join(out, 'authoring', 'define-block', 'index.html'), '<html lang="en"><body></body></html>')
    assert.throws(() => writeSearch(out, LIST), /no page has an article/)
    assert.equal(existsSync(join(out, 'search.js')), false)
  })
})
