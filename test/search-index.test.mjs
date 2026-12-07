import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { articleHtml, buildIndexes, decodeEntities, htmlText, indexFile, pageSections } from '../scripts/search-index.mjs'
import { excerpt, fold, prepare, search } from '../scripts/search-client.js'

/** A page document as the build writes it: the navbar, sidebar, outline and footer around the article. */
const page = ({ lang = 'en', title = 'Publishing · PWFabric', article, robots = '' }) => `<!doctype html>
<html lang="${lang}"><head><title>${title}</title>${robots}<style>.x{}</style></head><body><div id="pw-root">
<header data-block-type="navbar"><a href="/">PWFabric</a><form role="search"><input type="search" name="q"></form></header>
<aside data-block-type="sidebar"><a href="/authoring/">Authoring</a> Publishing everywhere</aside>
<main id="article" data-block-id="article" data-block-type="container">
<nav data-block-type="breadcrumb"><a href="/self-host/">Self-hosting</a></nav>
<div id="body" data-block-id="body" style="max-width:1440px" data-block-type="prose"><style data-pw-shared="10"></style><div data-prose-id="pw-prose-body">${article}</div></div>
<div data-block-type="table-of-contents">On This Page</div>
</main>
<div id="legal" data-block-id="legal" data-block-type="prose"><p>© PhiMajor Solutions</p></div>
</div><script type="module" src="/search.js"></script></body></html>`

const ARTICLE = [
  '<h1 id="publishing">Publishing</h1>',
  '<p>Your app goes live at its <strong>own</strong> address &amp; stays there.</p>',
  '<h2 id="before-you-publish">Before you publish<a href="/#before-you-publish" data-pw-prose-anchor="" aria-hidden="true" tabindex="-1">#</a></h2><ul><li>Run the checks</li><li>Pick a name</li></ul>',
  '<div data-pw-prose-code=""><button type="button" data-pw-prose-copy="0">Copy</button><pre data-lang="bash"><code>pwf build --router path &lt;div&gt;</code></pre></div>',
  '<h3 id="custom-domains">Custom <code>domains</code></h3><div data-pw-prose-table=""><table><tr><td>Point a CNAME at&nbsp;your host.</td></tr></table></div>',
].join('\n')

describe('the search index builder', () => {
  it('reads character references', () => {
    assert.equal(decodeEntities('a &amp; b &lt;c&gt; &quot;d&quot; &#39;e&#x27; &nbsp;f &bogus;'), `a & b <c> "d" 'e'  f &bogus;`)
  })

  it('keeps the words a reader sees: no styles, scripts, buttons or # links, block edges as spaces', () => {
    assert.equal(htmlText('<p>one</p><p>two<b>three</b></p><style>x{}</style><button>Copy</button><script>alert(1)</script>'), 'one twothree')
    assert.equal(htmlText('<h2>Title<a href="#t" aria-hidden="true">#</a></h2>'), 'Title')
  })

  it('reads the article (the prose block "body") only, to its own closing tag', () => {
    const html = articleHtml(page({ article: ARTICLE }))
    assert.ok(html.includes('Before you publish'))
    assert.ok(html.includes('Point a CNAME'))
    for (const chrome of ['Publishing everywhere', 'Self-hosting', 'On This Page', 'PhiMajor']) assert.ok(!html.includes(chrome), chrome)
    assert.equal(articleHtml('<main>no article</main>'), null)
    assert.equal(articleHtml('<div data-block-id="legal" data-block-type="prose"><p>footer</p></div>'), null)
    // Attributes in any order; an unclosed article is no article.
    assert.equal(articleHtml('<div data-block-type="prose" data-block-id="body"><p>x</p></div>'), '<p>x</p>')
    assert.equal(articleHtml('<div data-block-id="body" data-block-type="prose"><div><p>x</p></div>'), null)
  })

  it('cuts a page at its h2 and h3 headings, each section with its anchor, heading and text', () => {
    const p = pageSections(page({ article: ARTICLE }))
    assert.equal(p.lang, 'en')
    assert.equal(p.title, 'Publishing')
    assert.deepEqual(p.sections, [
      { anchor: '', heading: 'Publishing', text: 'Your app goes live at its own address & stays there.' },
      { anchor: 'before-you-publish', heading: 'Before you publish', text: 'Run the checks Pick a name pwf build --router path <div>' },
      { anchor: 'custom-domains', heading: 'Custom domains', text: 'Point a CNAME at your host.' },
    ])
    for (const s of p.sections) assert.doesNotMatch(s.text, /Copy|Publishing everywhere|PhiMajor|On This Page/)
  })

  it('takes the title from <title> when the article has no h1, and skips noindex pages and pages without an article', () => {
    assert.equal(pageSections(page({ title: 'Only title', article: '<p>words</p>' })).title, 'Only title')
    assert.equal(pageSections(page({ article: ARTICLE, robots: '<meta name="robots" content="noindex" />' })), null)
    assert.equal(pageSections('<html lang="en"><title>x</title><main>m</main></html>'), null)
  })

  it('writes one index per language, pages in order, sections pointing at their page', () => {
    const indexes = buildIndexes([
      { url: '/', html: page({ article: '<h1 id="home">Home</h1><p>Start here.</p>' }) },
      { url: '/self-host/publishing/', html: page({ article: ARTICLE }) },
      { url: '/de/', html: page({ lang: 'de-DE', article: '<h1 id="start">Startseite</h1><p>Veröffentlichen.</p>' }) },
      { url: '/404', html: page({ article: ARTICLE, robots: '<meta name="robots" content="noindex" />' }) },
    ])
    assert.deepEqual([...indexes.keys()], ['en', 'de-DE'])
    const en = indexes.get('en')
    assert.deepEqual(en.pages, [
      ['/', 'Home'],
      ['/self-host/publishing/', 'Publishing'],
    ])
    assert.deepEqual(en.sections[0], [0, '', 'Home', 'Start here.'])
    assert.deepEqual(
      en.sections.slice(1).map((s) => [s[0], s[1]]),
      [
        [1, ''],
        [1, 'before-you-publish'],
        [1, 'custom-domains'],
      ],
    )
    assert.deepEqual(indexes.get('de-DE').pages, [['/de/', 'Startseite']])
    assert.equal(indexFile('de-DE'), 'search/de-de.json')
  })
})

describe('the search script', () => {
  const index = buildIndexes([
    { url: '/', html: page({ article: '<h1 id="home">Welcome</h1><p>Build apps with the engine, then publish them.</p>' }) },
    { url: '/self-host/publishing/', html: page({ article: ARTICLE }) },
    { url: '/self-host/domains/', html: page({ article: '<h1 id="d">Domains</h1><p>A domain is an address.</p>' }) },
  ]).get('en')
  const records = prepare(index)

  it('folds case, accents and the dotless i', () => {
    assert.equal(fold('Yayınla ÇALIŞ Été'), 'yayinla calis ete')
  })

  it('links a section to page#anchor and the page top to the page', () => {
    assert.deepEqual(
      records.map((r) => r.url),
      ['/', '/self-host/publishing/', '/self-host/publishing/#before-you-publish', '/self-host/publishing/#custom-domains', '/self-host/domains/'],
    )
  })

  it('finds every word at the start of a word, the heading and title first', () => {
    assert.deepEqual(
      search(records, 'domain').map((r) => r.url),
      ['/self-host/domains/', '/self-host/publishing/#custom-domains'],
    )
    assert.equal(search(records, 'publ').map((r) => r.url)[0], '/self-host/publishing/')
    assert.deepEqual(
      search(records, 'cname host').map((r) => r.url),
      ['/self-host/publishing/#custom-domains'],
    )
    assert.deepEqual(search(records, 'ublish'), [])
    assert.deepEqual(search(records, '  '), [])
    assert.equal(search(records, 'the', 2).length, 2)
  })

  it('finds a page by its address as by its title, at its top first', () => {
    const licence = prepare(
      buildIndexes([
        { url: '/', html: page({ article: '<h1 id="home">Home</h1><h2 id="two">Two licences</h2><p>One licence, then another licence.</p>' }) },
        { url: '/licence/', html: page({ article: '<h1 id="l">Licensing</h1><p>Read the licence.</p>' }) },
      ]).get('en'),
    )
    assert.equal(search(licence, 'licence')[0].url, '/licence/')
  })

  it('cuts an excerpt around the first match, the matched words marked', () => {
    const parts = excerpt('one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen', 'twelve', 6)
    assert.deepEqual(parts[0], { text: '… ', mark: false })
    assert.deepEqual(
      parts.find((p) => p.mark),
      { text: 'twelve', mark: true },
    )
    assert.equal(parts.map((p) => p.text).join(''), '… ten eleven twelve thirteen fourteen fifteen …')
  })
})
