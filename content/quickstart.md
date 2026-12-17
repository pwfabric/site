---
title: Quick start
description: Three short tracks — run an exported app with pwf run, write a first block (a manifest and a component), or build a PWFabric app from scratch with the pwf command line on the open foundation.
updated: 2026-12-18
---

# Quick start

Three things bring people here. Pick the one that is yours.

| You have… | Track |
|---|---|
| a built PWFabric app, and a machine or host of your own | [A — run an exported app](#track-a--run-an-exported-app) |
| an idea for a block the catalog does not have | [B — write a first block](#track-b--write-a-first-block) |
| nothing yet, and want an app of your own | [C — build a PWFabric app from scratch](#track-c--build-a-pwfabric-app-from-scratch) |

Tracks A and C use `pwf`, the PWFabric command line. It needs Node 22.
The `@pwfabric/*` packages are on the npm public registry: installing them
needs no token and no `.npmrc` setting.

```bash
npm install -g @pwfabric/cli   # puts `pwf` on your PATH
pwf --version
```

This site describes **PWFabric 5.0**, a prerelease: `pwf --version` prints
`5.0.0-next.0`. The latest stable release on npm is `4.4.0`; until 5.0 is
published there, `npm install -g @pwfabric/cli` installs 4.4.0, and
[Upgrading to 5](/upgrading-to-5) lists what differs. A stable release is
published on npm only. A prerelease (a version with `-next.`) is published on
GitHub Packages only, needs a token and is never `latest`: install one only
when told to. (Versions 3.15.0 and 4.0.0 were published on GitHub Packages only; if you
installed one of them from there, remove the two `@pwfabric:registry` lines
from your `~/.npmrc`.) They are ES modules only: a project that imports them sets
`"type": "module"` in its `package.json`. Every command lists its options with
`pwf <command> --help`; all of them are on the [CLI](/cli) page. (To work on
PWFabric itself, clone [pwfabric/pwfabric](https://github.com/pwfabric/pwfabric),
`pnpm install && pnpm build`, and run `node packages/cli/dist/bin.js`.)

## Track A — run an exported app

A pwapp runs on anything that serves files. There is no build step and no
Node process: the runner is a browser ES module that reads the app's JSON
files and mounts the renderer.

**1. Get the built app.** A host that builds PWFabric apps can export one as a
complete runnable folder, usually zipped; [`pwf build`](#track-c--build-a-pwfabric-app-from-scratch)
writes the same folder. (A `pwpack` on its own is the app's source: it has no
engine in it and is not runnable by itself.)

**2. Unzip it.** You get:

```text
index.html      ← the shell: import map, preloads, mount point
_headers        ← the app's Content Security Policy, for hosts that read it
publish.json    ← what was built: atoms, hashes, the policy
assets/         ← runner, boot (calls runApp()), embed (the renderer), theme.css — content-hashed names
LICENSES/       ← the licence texts and notices of the engine and the packs in the app
robots.txt      ← lets search engines read the app
shims/          ← import-map targets the block bundles resolve against
pwpack/         ← project.json, surfaces/*.receipt.json, navigation, appearance…
blocks/         ← manifest.json + one hash-pinned bundle per block type, each with its integrity
engines/        ← connector engines, if the app has connections
```

**3. Run it.**

```bash
pwf run ./my-app-export
# Serving ./my-app-export at http://127.0.0.1:4700/
```

`pwf run <folder>` serves any built pwapp folder, the one an export gives or
the one [`pwf build`](#track-c--build-a-pwfabric-app-from-scratch) writes. It
also takes a packaged `.pwapp` file and serves it from memory. It answers as a
static host does: a page's own document (`<page>/index.html`) at its address,
and `404.html` with status 404 where no page is (a hash-routed folder, which
has none, answers `index.html`). `--port <n>` picks another port (`0` for any free one)
and `--host <name>` another interface.

The runner fetches `pwpack/project.json` and `blocks/manifest.json`, mounts
into `#root`, and routes with `#/<page>` in the URL. Hash routing is the
default because it works on every host without configuration.

**4. Put it anywhere.** `pwf run` is a convenience, not a requirement: the
folder is plain static files, and any static file server or host serves it
the same way. The shell the export writes is, in essence:

```html
<link rel="stylesheet" href="./assets/theme.3248118d.css" />
<script type="importmap">{ "imports": { … } }</script>
<link rel="modulepreload" href="./assets/runner.9094f562.js" />
<script async src="./assets/embed.4f99b147.js"></script>
<div id="root"></div>
<script type="module" src="./assets/boot.7838adfe.js"></script>
```

and the boot module calls
`runApp({ manifestLocks: { blocks: '…', engines: '…' }, source: './pwpack', blocks: './blocks/', engines: './engines', renderer: './assets/embed.4f99b147.js', router: 'hash' })`:
the runner checks the blocks and engines manifests against those hashes before
it mounts, and loads only a block module whose integrity the renderer
verifies.
The renderer loads `async`, so nothing large holds the first paint; an app
that requires sign-in does not name it at all, and the runner adds it only
when it draws a page, so a visitor stopped at the gate never downloads it. The runtime files carry a hash of their content in their
names, and `_headers` lets a host keep them for a year.
The shell's few inline scripts (the import map among them) are allowed by
hash in the app's Content Security Policy; start-up code of your own goes in
a file.

`runApp()` takes `source`, `blocks`, `engines`, `router` (`'hash'` ·
`'path'` · `'auto'`) and `mount`; every one has a default that
matches the folder above, so `runApp()` with no arguments is equivalent. Clean
URLs (`router: 'path'`) need the app's base declared with `<base href="/">`
(the app's sub-path, if it has one), or the shell's relative script addresses
miss on nested paths; `router: 'auto'` chooses them only when the shell also
carries `<meta name="pw-router" content="path" />`. `pwf build --router path`
(or `--router auto`, with `--base /sub/path/` for a sub-path) writes both, and
one document per page that a static host serves as it is; see
[`pwf build`](/cli#pwf-build).

That is the whole self-host for a static app. If the app reads or writes data
it will call an API: its own records are read and written at
`<api base>/records/<Entity>` (under `pwf dev`, and `pwf run` of an app
folder, that base is `/_host`), and the
[records protocol](/self-host/data#the-endpoint-table) lists every call and
answer a host must give; if it gates pages behind sign-in it will talk to an
issuer. What goes on the wire in each case, and what your host must provide,
is in [Self-hosting](/self-host):
[the envelope](/self-host/envelope), [data and receipts](/self-host/data),
[visitor sign-in](/self-host/session).

Source: `packages/cli/src/commands/run.ts` (`pwf run`),
`packages/cli/src/dev/shell.ts` (the shell and `boot.js`),
`packages/runner/src/types.ts` (`RunAppOptions`),
`packages/runner/src/run-app.ts` (`runApp`).

## Track B — write a first block

A block is a folder in an app or a pack: a `manifest.json` that declares its
props as data, and a `component.tsx` that draws them. No library is needed to
write one: the manifest is the block's only definition of its props, and the
compiler turns the component into the module the renderer loads. You need
`pwf` (see the top of this page) and an app folder; `pwf create my-app`
gives you one (see [track C](#track-c--build-a-pwfabric-app-from-scratch)).

**1. Add the block.** In the app folder:

```bash
pwf add block text/customer-quote
# Added block text.customer-quote
#   wrote atoms/blocks/text/customer-quote/manifest.json
#   wrote atoms/blocks/text/customer-quote/component.tsx
```

The block's id is `<category>.<type>`, `text.customer-quote`; a page places
it by its type, `customer-quote`.

**2. Declare its props.** `atoms/blocks/text/customer-quote/manifest.json`
says what the block takes, once, with a JSON schema for each prop, and what
a composer (a person or a model) reads to choose it:

```json
{
  "id": "text.customer-quote",
  "kind": "block",
  "version": "0.1.0",
  "category": "text",
  "name": "customer-quote",
  "state": "experimental",
  "knowledge": {
    "purpose": "Shows one customer's words with their name and role.",
    "useCases": ["A testimonial on a landing page"],
    "composesWith": ["section", "grid"],
    "antiPatterns": ["A long review: use prose"]
  },
  "definition": {
    "props": [
      { "name": "quote", "type": "string", "required": true, "jsonSchema": { "type": "string", "minLength": 10, "maxLength": 500 }, "copy": true },
      { "name": "author", "type": "string", "required": true, "jsonSchema": { "type": "string" }, "copy": true },
      { "name": "role", "type": "string", "jsonSchema": { "type": "string" }, "copy": true }
    ],
    "defaultProps": {},
    "canHaveChildren": false
  }
}
```

`copy: true` marks a prop the visitor reads: the app writes those words, the
block holds none of its own. A block that emits events lists them in
`definition.events` (`{ "name": "block:click", "description": "…" }`).

**3. Draw them.** `component.tsx` beside it; a default export is fine (the
compiler emits the named `Component` the runtime loads):

```tsx
import type { ReactElement } from 'react'
import type { Block } from '@pwfabric/contracts'

export interface CustomerQuoteProps {
  readonly quote: string
  readonly author: string
  readonly role?: string
}

export default function CustomerQuote({ block, props }: { block: Block; props: CustomerQuoteProps }): ReactElement {
  return (
    <blockquote id={block.id} data-block-id={block.id} data-block-type="customer-quote">
      <p>{props.quote}</p>
      <footer>{props.author}{props.role ? `, ${props.role}` : ''}</footer>
    </blockquote>
  )
}
```

The renderer fills in the declared defaults and checks each prop's shape
before the block draws. A block may instead export `mount` (and `html` for
its first frame) and draw itself without React; see
[Writing a block](/authoring/define-block).

**4. Place it and check it.** In `app/surfaces/home.receipt.json`:

```json
{ "id": "q1", "type": "customer-quote", "props": { "quote": "Shipped in an afternoon.", "author": "A. Reader", "role": "Product manager" } }
```

```bash
pwf validate
```

`pwf validate` judges every placed block against its manifest: a value that
breaks the declared shape is reported with the page, the block and the prop
(`quote` of `"Too short"` gives `BLOCK_PROP_SHAPE … sets quote, which is
shorter than 10 characters`). `pwf dev` shows the block on the page.

**5. Ship it.** `pwf build` compiles the block into a hash-pinned module
listed in the app's `blocks/manifest.json`; a pack of blocks is shared as a
`.pwpack` (`pwf create --pack`, then `pwf pack`). The shapes are in
[How a block reaches a page](/authoring#how-a-block-reaches-a-page).

Source: `packages/cli/src/commands/add.ts` (`pwf add block`),
`packages/contracts/src/fabric/block-module.ts` (the block module),
`packages/pack/src/block-props.ts` (the prop checks).


## Track C — build a PWFabric app from scratch

You need Node 22 and `pwf` (see the top of this page). Everything below runs
on your machine, with no account and no network.

**1. The foundation.** Every app stands on a foundation pack, the pack that
supplies the blocks, the theme and the icons its pages are made of. The open
[foundation](/foundation), `@pwpack/foundation` 4.1.0 (Apache-2.0), ships
inside `pwf`: there is nothing to download. A foundation pack of your own
works the same way (`--foundation <path>`).

**2. Create the app.**

```bash
pwf create my-app
# Created @pwpack/local/my-app in …/my-app
#   foundation @pwpack/foundation@4.1.0 (sha256:31e3988b…)
#   taken from the foundation shipped with pwf
#   cached in  .pwf/packs/@pwpack/foundation@4.1.0
#   home page  heading, text, button; theme theme-base
```

`pwf create` writes a canonical pwpack folder (`"formatVersion": "1.3"`,
`"runtime": "5"`):

```text
my-app/
├── pwpack.json                      the app's id, version and pages; pins the foundation by content hash
├── app/
│   ├── plan.json                    what the app is for, page by page
│   ├── definitions/appearance.json  the foundation's theme, theme-base
│   ├── definitions/navigation.json
│   └── surfaces/home.receipt.json   the first page, from the foundation's blocks
├── atoms/README.md                  your own blocks go here
├── .gitignore                       keeps .pwf/ out of version control
└── .pwf/packs/…                     a local copy of the foundation, so everything works offline
```

**3. Work on it.**

```bash
cd my-app
pwf dev
# pwf dev: serving … at http://127.0.0.1:<port>/
```

`pwf dev` builds the app, serves it and rebuilds on every change. Open
`app/surfaces/home.receipt.json`, change a `content` prop, save: the page
reloads. Add a page by writing another `*.receipt.json` and listing its key in
`pwpack.json` under `app.surfaceOrder`. Stop it with Ctrl+C.

**The menu.** `app/definitions/navigation.json` is the app's menu, but it
draws nothing on its own: the runner fills it into every `navbar` block a page
places whose `links` is empty or unset. The starter page places no navbar, so
add one where the menu goes, for example as the page's first block:

```json
{ "id": "nav", "type": "navbar", "props": { "logoText": "My app" } }
```

```json
{ "navbar": { "links": [ { "label": "Home", "href": "/" }, { "label": "About", "href": "/about" } ] } }
```

The navbar reads three words of the app's (its menu button and landmark
labels); `pwf validate` lists them as `MESSAGES_MISSING` until
`app/plan.json` sets them in `messages`:

```json
{ "messages": { "ui.menu.open": "Open menu", "ui.menu.close": "Close menu", "ui.nav.main": "Main" } }
```

It then warns `SKIP_LINK_MISSING` and `MAIN_LANDMARK_MISSING`: give the box
that holds the page's content `"landmark": "main"` and an id, name that id
in the navbar's `skipTo`, and set `ui.skipToContent`, the skip link's words.

A call to action in the bar is a child of the navbar, such as a `button`; see
[Upgrading to 5](/upgrading-to-5#6-the-navbar).

Each `href` is written root-relative to the app (`/` is the entry page,
`/<key>` another page) and rewritten for the router in use (`#/about` under
hash routing). A navbar that sets its own `links` keeps them, and one without
a `logoHref` gets the entry page, so its logo leads home. Without a
`navigation.json` the build derives one link per page, labelled with the
page's `title` (else its key). The same file can also declare `footer.columns`
(the runner draws them as a footer band on pages that have no footer of their
own) and `account` (which shell block carries the visitor's sign-in control).
The file's full shape is in the [envelope reference](/self-host/envelope#the-other-envelope-files).

**4. Check it.**

```bash
pwf validate
# @pwpack/local/my-app@0.1.0: valid (0 errors, 0 warnings; layout canonical; …)
# Notes (1):
#   DOC_FILE  atoms/README.md …
```

Notes are information, not problems: here, that `atoms/README.md` is a
document, not an atom.

`pwf validate` checks the folder against the pwpack format and every pinned
pack against its content hash. It exits `1` on any error.

**5. Pack it.**

```bash
pwf pack
# Packed @pwpack/local/my-app@0.1.0
#   file  …/my-app/my-app-0.1.0.pwpack
```

The `.pwpack` is the app's source in one deterministic archive: the same
folder always gives the same bytes. It is the form you hand to someone else
or import elsewhere.

**6. Build it.**

```bash
pwf build
# built 1 page, 3 block types, 0 engines — 57/58 atoms compiled …
# wrote 34 files to .pwf/out
```

`.pwf/out/` is the runnable app, a **pwapp**: `index.html`, the runner, one
compiled bundle per block type and the app's JSON. `--out <dir>` writes it
somewhere else.

**7. Run it.**

```bash
pwf run .pwf/out
# Serving .pwf/out at http://127.0.0.1:4700/
```

Open the address. That folder is plain static files: copy it to any static
host and it runs there the same way. It routes by hash (`#/<page>`); for clean
`/<page>/` addresses build with `pwf build --router path`: every page is then
a document of its own, which any static host serves without configuration. An app with
records reads them from a host: `pwf run` of the app folder serves them
read-only under `/_host`, and a copied folder has none (see
[the records protocol](/self-host/data#the-endpoint-table)).

You just built a PWFabric application from scratch.

To start the next one, run `pwf create` again: it writes a working app
folder on a foundation pack to build on.

Source: `packages/cli/src/commands/` (`create.ts`, `dev.ts`,
`validate.ts`, `pack.ts`, `build.ts`, `run.ts`).

## Next steps

- [CLI](/cli) — every `pwf` command and option
- [Specification](/specification) — the formats a pwpack and a pwapp are made of
- [Authoring](/authoring) — blocks, capabilities, and how a block reaches a page
- [Writing a block](/authoring/define-block) — the manifest, the component, and what the runtime does with each
- [Upgrading to 5](/upgrading-to-5) — what changed from 4.x
- [Self-hosting](/self-host) — everything a downloaded app needs from a host
- [Licensing](/licence) — what you may do with the code
