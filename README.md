# pwfabric.com

The documentation site of [PWFabric](https://github.com/pwfabric/pwfabric),
served at <https://pwfabric.com>. The site is itself a PWFabric app: the
engine it documents builds it into a static site.

| Path | What it is |
|---|---|
| `content/` | Each page's Markdown — the text you edit. Frontmatter: `title`, `description`, `updated` (the date "Last updated on" shows). |
| `site/` | The PWFabric app: `pwpack.json` (page order, pinned packs), `app/` (layout, page receipts, plan, definitions), `atoms/` (the site's theme and its one block, `navbar-style`), `media/` (fonts, favicon, the PhiWebs symbol). |
| `public/` | Files copied into the build as they are: `CNAME` (the custom domain), `robots.txt`. |
| `scripts/` | Small dependency-free Node scripts; each says what it does at its top. |
| `test/` | Tests of the search scripts (`pnpm test`, Node's own test runner). |

The pages' Markdown is written into the page receipts by `pnpm content`, so
the Markdown stays the source and the receipts are what the engine builds.
Breadcrumbs, previous/next and the sidebar live in the receipts themselves.

Three pages are landing pages: home, Architecture and Foundation. Their
receipts say `"layout": false` and draw a hero and sections of blocks around
the article (the words of those sections are written in the receipt itself).
They carry copies of the layout's navbar, footer and sidebar, which
`pnpm content` keeps equal to the layout's. The diagrams they show are SVG
files in `site/media/`, drawn by `node scripts/diagrams.mjs`; after redrawing
one, record it again with
`pnpm exec pwf media add site/media/<file>.svg --source generated --licence Apache-2.0 --dir site`.

## Run it

Node 22 and pnpm 10. `@pwfabric/cli` installs from the npm public registry:
no token and no `.npmrc` are needed.

```bash
pnpm install
pnpm packs      # the packs site/pwpack.json pins (see "Packs" below)
pnpm dev        # pwf dev: serves the app and reloads on every change
```

After editing a page in `content/`:

```bash
pnpm content    # write the Markdown into the receipts
pnpm validate   # pwf validate: 0 errors expected
```

## Packs

The site stands on the first-party foundation pack, which is proprietary: its
archive is never committed here (`.gitignore`, and `pnpm check:packs` in CI).
`packs.lock.json` names the private repository whose GitHub release
`<name>@<version>` holds each pinned archive, and pins the archive's sha256.
`pnpm packs` downloads it with `gh release download`, so your `gh` login (or
`GH_TOKEN`) must be able to read that repository; it checks the sha256 and
installs the pack with `pwf add`. In CI and the deployment, only the step
that fetches the archives holds the `PWPACKS_READ_TOKEN` secret (a fine-grained token of the phiwebs org, contents:read on phiwebs/pwpacks); installing
and building run without it.

A new foundation release: build or download the archive, run
`pnpm exec pwf add <foundation-x.y.z.pwpack> --dir site` (it rewrites the pin
in `site/pwpack.json`), and put its version and sha256 in `packs.lock.json`.

## Build

```bash
pnpm build      # pwf build site --router path --out out, then scripts/pages.mjs
pnpm check:sitemap && pnpm check:llms && pnpm check:links
pnpm serve      # out/ at http://127.0.0.1:4711, served by GitHub Pages' rules
```

`--router path` matters: it gives every page a document of its own, a
sitemap with every page, and `llms.txt` / `llms-full.txt`. `scripts/pages.mjs`
then readies `out/` for GitHub Pages:

- every page is also written as `<page>.html`, so the addresses the site has
  always had (`/faq`) answer with the page itself, beside the engine's own
  `/faq/`;
- `sitemap.xml`, `llms.txt` and `llms-full.txt` are written from `content/`
  (the Markdown as written, code blocks and tables included);
- `public/` is copied over the build;
- the search is written (see Search below).

## Deploy

GitHub Pages, from GitHub Actions. Nothing deploys on a merge:
`.github/workflows/deploy.yml` runs by hand (Actions → Deploy → Run workflow,
or `gh workflow run deploy.yml --ref main`). It runs the same checks as CI,
checks that `out/CNAME` is `pwfabric.com`, and publishes `out/`.

## Search

The box is the navbar's own search field (`showSearch`, placeholder
"Search documentation…"); the engine writes no search index, so the build
adds one, with no WebAssembly, no `eval` and no other origin:

- **Index**: `scripts/search-index.mjs`, run by `scripts/pages.mjs`. It reads
  each page document the engine wrote, keeps only the article (the `prose`
  block `body` that `pnpm content` fills; not the navbar, sidebar, outline or
  footer) and cuts it at its `h2`/`h3` headings. Every section is
  `[page, anchor, heading, text]`, in one file per `<html lang>`:
  `out/search/en.json`, about 190 KB, 65 KB gzipped, fetched on the first
  keystroke. The build prints its size.
- **Script**: `scripts/search-client.js`, copied to `out/search.js` and loaded
  by every page document (`<script type="module" src="/search.js">` before
  `</body>`, the old `<page>.html` addresses and `404.html` included). A
  block may not load code or fetch, so the script gives the navbar's field
  its results: a combobox with a listbox, Arrow keys, Enter, Escape, `/` and
  Ctrl/Cmd+K (on a phone the shortcut opens the menu first). A result links
  to `/page/#heading`. Matching is word-prefix, case- and
  accent-insensitive; a word in a heading ranks above one in the page's title
  or address, above one in the text.
- **Policy**: unchanged. The engine writes the Content Security Policy into
  each document's `<meta http-equiv>`; its `script-src 'self'` and
  `connect-src 'self'` already allow a same-origin script that fetches a
  same-origin JSON file, and the script's styles go in through a constructed
  stylesheet.

## The navbar's logo

The navbar shows the PWFabric mark (`site/media/pwfabric-mark.svg`: the PhiWebs
symbol with a W in the same blocks) beside "pwfabric". The navbar takes one logo, so the site's own block
`navbar-style` (`site/atoms/blocks/site/navbar-style/`), placed once in the
layout, adds what its props do not, as one stylesheet the engine hoists into
the page's CSS: the symbol centred on the name's line, the dark mark
(`pwfabric-mark-dark.svg`) painted in the same box on a dark ground (the
visitor's dark choice, or the system's unless the visitor chose light), and a
search field wide enough for its placeholder. No script.

## Licence

The site's code and text are under the Apache License 2.0 (`LICENSE`). The
foundation pack the site is built from is not part of this repository and
not under its licence.
Manrope is under the SIL Open Font License 1.1
(`site/media/fonts/manrope-LICENSE.txt`). The PhiWebs symbol
(`site/media/phiwebs-symbol*.svg`) and the PWFabric mark
(`site/media/pwfabric-mark*.svg`) are not under the Apache License: they are
PhiMajor Solutions' proprietary marks. "PWFabric", "PhiMajor" and their
marks are trademarks of PhiMajor Solutions; see
[Licensing](https://pwfabric.com/licence).
