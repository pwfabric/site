# pwfabric.com

The documentation site of [PWFabric](https://github.com/pwfabric/pwfabric),
served at <https://pwfabric.com>. The site is itself a PWFabric app: the
engine it documents builds it into a static site.

| Path | What it is |
|---|---|
| `content/` | Each page's Markdown — the text you edit. Frontmatter: `title`, `description`, `updated` (the date "Last updated on" shows). |
| `site/` | The PWFabric app: `pwpack.json` (page order, pinned packs), `app/` (layout, page receipts, plan, definitions), `atoms/` (the site's theme), `media/` (fonts, favicon). |
| `public/` | Files copied into the build as they are: `CNAME` (the custom domain), `robots.txt`. |
| `scripts/` | Small dependency-free Node scripts; each says what it does at its top. |

The pages' Markdown is written into the page receipts by `pnpm content`, so
the Markdown stays the source and the receipts are what the engine builds.
Breadcrumbs, previous/next and the sidebar live in the receipts themselves.

## Run it

Node 22 and pnpm 10.

```bash
pnpm install
pnpm packs      # the packs site/pwpack.json pins, from github.com/pwfabric/packs releases
pnpm dev        # pwf dev: serves the app and reloads on every change
```

After editing a page in `content/`:

```bash
pnpm content    # write the Markdown into the receipts
pnpm validate   # pwf validate: 0 errors expected
```

## Build

```bash
pnpm build      # pwf build site --router path --out out, then scripts/pages.mjs
pnpm check:sitemap && pnpm check:llms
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
- `public/` is copied over the build.

## Deploy

GitHub Pages, from GitHub Actions. Nothing deploys on a merge:
`.github/workflows/deploy.yml` runs by hand (Actions → Deploy → Run workflow,
or `gh workflow run deploy.yml --ref main`). It runs the same checks as CI,
checks that `out/CNAME` is `pwfabric.com`, and publishes `out/`.

## Search

The site has no search yet. The engine writes no search index, and the
foundation pack has no search block that reads one.

## Licence

The site's code and text are under the Apache License 2.0 (`LICENSE`).
Manrope is under the SIL Open Font License 1.1
(`site/media/fonts/manrope-LICENSE.txt`). "PWFabric", "PhiMajor" and their
marks are trademarks of PhiMajor Solutions; see
[Licensing](https://pwfabric.com/licence).
