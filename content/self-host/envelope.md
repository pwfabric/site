---
title: The envelope
description: The pwapp envelope format — the JSON files a built PWFabric app is made of, how pages, routes and blocks are declared in them, and how the runner reads them.
updated: 2026-12-23
---

# The envelope

A pwapp is two things: an **envelope** (the app as data — plain JSON files
under `pwpack/`) and a **runtime** that runs it (the runner, the renderer, and
the block bundles and capability modules the pages use). The runner never compiles the envelope in;
it fetches the files at load time from a folder path or an absolute URL, so
the same package works at a host root, under a sub-path, or on a CDN.

Every claim here is taken from the engine source; each section names its
file. What the code leaves open is under [Unverified](#unverified).
Repo-relative paths below are under `packages/runner/src/` unless a longer
path is given.

## The built app and the bare envelope

| Form | Contents | Runs by itself? |
|---|---|---|
| Built app (a folder, often zipped) | envelope under `pwpack/` **plus** `index.html`, `_headers`, `publish.json`, `assets/`, `shims/`, `blocks/`, `engines/`, `capabilities/` (when the app calls one), `LICENSES/` | yes — serve the folder |
| Bare envelope | envelope only: `project.json`, `navigation.json`, `connections.json`, `appearance.json`, `surfaces/*.receipt.json`, `auth.json` when the app has a door | no — you supply the runtime and a block manifest |

A host that exports apps may offer either. In a bare envelope the paths are
relative to the archive root; the built app places the same files under
`pwpack/`.

## Layout of a built pwapp

```text
index.html                     the shell: import map, the first frame, mount point
_headers                       the app's Content Security Policy, for hosts that read it
publish.json                   what was built: packs, atoms, hashes, the policy
assets/boot.<hash8>.js         the module that calls runApp() with the manifest locks
assets/embed.<hash8>.js        the renderer, @pwfabric/runner/embed (defines window.PWFabric.render)
assets/runner.<hash8>.js       @pwfabric/runner, ES module
assets/theme.<hash8>.css       the app's token set as CSS custom properties
shims/*.mjs                    import-map targets for react, @pwfabric/* and, when a block
                               imports it, lit-html (one shared lit-html.mjs)
blocks/manifest.json           block type -> bundle file, SHA-256, execution decision
blocks/<type>.<hash8>.mjs      one ESM bundle per block type the pages use
engines/manifest.json          connector/provider engines (bundled or declared)
engines/<atomId>.<hash8>.mjs   bundled engines only
capabilities/manifest.json     the capability modules the app calls (only when it calls one)
capabilities/<namespace>.<hash8>.mjs   one module per capability namespace
LICENSES/                      licence texts and third-party notices of what the build ships
pwpack/project.json            pages, routes, identity              (required)
pwpack/navigation.json         navbar links                         (optional)
pwpack/appearance.json         appearance config                    (optional)
pwpack/connections.json        data connections                     (optional)
pwpack/auth.json               who the visitor is                   (optional)
pwpack/surfaces/<key>.receipt.json   one receipt per page
pwpack/media/<file>            media files the pages use, copied into the envelope
```

Under hash routing `index.html` is the only document; under path routing
`pwf build --router path` also writes a document per page (`<page>/index.html`)
and `404.html`. The runner fetches `project.json` and `blocks/manifest.json`
(both required), then `navigation.json`, `appearance.json`,
`connections.json` and `engines/manifest.json`, each of which may be absent.
It asks for `auth.json` only when `project.json` declares an `identity`, and
for `capabilities/manifest.json` only when the boot script locks one.

**Manifest locks.** `pwf build` writes the SHA-256 of `blocks/manifest.json`,
`engines/manifest.json` and, when there is one, `capabilities/manifest.json`
into the boot script (`runApp({ manifestLocks })`). A manifest whose bytes do
not hash to its lock stops the app before it mounts (`unapproved blocks
manifest`), so a page cannot be pointed at other bundles than the ones built
with it.

Source: `packages/runner/src/load-envelope.ts` (`loadEnvelope`, `wantsAuthJson`),
`packages/runner/src/run-app.ts` (`manifestLocks`).

## `project.json`

The runner's read contract is `PwappProject`. Three fields are required.

| Field | Type | Required | Meaning |
|---|---|---|---|
| `entrySurfaceId` | `string` | yes | page key of the entry page (`/` and `#/` resolve here) |
| `surfaceOrder` | `string[]` | yes | every page key, in order; this is the route table |
| `surfaceReceiptFiles` | `Record<key, path>` | yes | page key → receipt path relative to `source`, for every page. 5.0 infers no path: a page without an entry fails when it is requested |
| `schemaVersion` | `string \| number` | no | `"1.0.0"` today |
| `id` | `string` | no | the app's slug; keys the app session in session storage |
| `title` | `string` | no | document title, and the prefix of every page title |
| `locale` | `string` | no | BCP 47 tag (`en-GB`): the language dates and numbers are written in, and the page's `lang` |
| `messages` | `Record<id, string>` | no | the app's words, from `app/plan.json` `messages`: every word the runner draws (`gate.*`, `pill.*`, `account.*`, `notFound.*`, `session.*`, `bridge.*`, `auth.error.*`) and every word a block draws itself (`ui.*`, through `useAppMessage`) is read here only: the engine has no words of its own, so a missing id is drawn empty and `pwf validate` reports it (`MESSAGES_MISSING`). Placeholders `{name}`, `{code}`, `{n}` |
| `identity` | `{ required, topology?, methods? }` | no | `required: boolean`; `topology` is `'app'` (the default) or `'external'`; `methods` only when `topology === 'app'`. |

A host may write further fields for its own use (for example ids its record
API needs); the runner does not read them. Despite the names,
`entrySurfaceId` and `surfaceOrder` hold **page keys** (short route names such
as `home`, `people`), not surface ids.

Source: `packages/runner/src/types.ts` (`PwappProject`),
`packages/runner/src/helpers.ts` (`receiptFilesOf`).

## Pages, routes and links

A page is a key in `surfaceOrder`; its receipt is `surfaceReceiptFiles[key]`.
Routing is one rule in both modes: the location either names a key in
`surfaceOrder`, or it names nothing and the runner renders its not-found
page. It never falls back to the entry page.

- **hash mode** (default): `#/<key>`; `#/` and no hash mean the entry page.
  `#section` without a slash is an in-page anchor, never a route: following
  it scrolls the page shown (smoothly, unless the reader asked for reduced
  motion) and the runner writes it onto that page's route, query kept —
  `#/session?id=4#rsvp` — so a reload or a shared link opens the same page at
  the same place. A route may carry a query and an anchor, in that order.
- **following an in-page anchor moves focus** (both modes): the element the
  anchor names (an id, or a block id) takes focus, without a second scroll —
  a control as it is, anything else with `tabindex="-1"` and no focus ring —
  so the next Tab goes on from there. That makes a skip link of the app's own
  work without a menu: a link block first in the layout, `href: "#<main id>"`,
  styled to show only when focused (`states.focus`). `#` alone goes to the
  top and moves no focus.
- **path mode**: `<base><key>/` (the entry page is `<base>`), where `<base>` is
  the shell's `<base href>` — the folder of the page's own document, which a
  static host serves as it is. A `#section` link stays on the page
  shown (`<base><key>/?query#section`), although `<base href>` would resolve it
  against the entry page. `router: 'auto'` chooses path mode only
  when the page also declares `<meta name="pw-router" content="path">`.

Links inside receipts are written **root-relative to the app**: `/people`,
`/people/`, or `/` for the entry page. At render time the runner rewrites
every internal string under a `href` prop or any prop ending in `Href`
(such as `linkHref`) into the active router's form. Absolute-scheme URLs
(`https:`, `mailto:`) and fragment links (`#…`) are left alone. An unknown key
is still rewritten, so the click lands on the in-app not-found page.

Since 5.3.0:

- **A link to a file the server answers** is written as given. A
  root-relative link whose last segment has a file extension and that names
  no page (`/feed.xml`, `/files/terms.pdf`) gets the base in front and opens
  with a document load; it became `/feed.xml/` (a 404) under path routing and
  `#/feed.xml` under hash routing. A page whose name has a dot stays a page.
  [`pwf check --links`](/cli#pwf-check) lists such a link apart when the build
  does not hold the file: it must come from the server, and it is not counted
  as broken.
- **A link with an expression in it** (`/{{state.d ? concat('?day=', state.d) : ''}}`)
  is resolved before it is rewritten, so a `?` inside the expression is not
  taken for the start of the query. The result keeps the form the author
  wrote: a run of leading slashes the data made is one slash, and a link
  written without a scheme never gets one from data (`/{{state.x}}` with `x`
  = `/evil.com` gave `//evil.com`, another site; it stays in the app).
- **A page change in a layout mounts the page's own blocks fresh**; only the
  layout's blocks (navbar, sidebar, footer) live on. A block with the same id
  on two pages no longer carries its state from one to the other, and one
  with the same id and another type draws its own type. A change of the
  query alone keeps the page and its blocks, unless it changes what the page
  reads (`/book?what=checkup`): then the page is drawn anew and arrives like
  a page, with focus on its heading and its title said.
- **Back puts a page where it was left**: the scroll position is kept in the
  history entry and restored once the page is long enough. A page a link
  asks for that cannot be loaded (offline, a module that failed) is gone to
  by a document load.
- **The canonical address** of a record page keeps the query keys its
  `recordId` and its title read, sorted, and drops the others
  (`/story/?s=a`, not `/story/`). On the first page of a load, a canonical
  link or description the server wrote into the document stays; only an
  in-app page change sets them.

Source: `packages/runner/src/router.ts`,
`packages/runner/src/helpers.ts` (`pageKeyOf`, `isHrefKey`, `rewriteHrefs`,
`fileLinkOf`, `withFileLinks`), `packages/runner/src/description.ts`
(`canonicalOf`), `packages/contracts/src/fabric/app-layout.ts`
(`assembleIntoLayout`, `pageKey`).

## `surfaces/<key>.receipt.json`

A receipt is the render input for one page. The runner reads:

| Field | Type | Notes |
|---|---|---|
| `blocks` | `BlockNode[]` | required; each node has `type`, `props`, optional `children` |
| `title` | `string` | optional; composed with `project.title` unless it already starts with it |
| `appearance` | `{ config: {...} }` | optional; a ref object with the page's resolved theme |
| `capabilities` | `{ capability, config? }[]` | optional; passed to the renderer as-is (data-bound blocks derive their sources from it) |

A receipt may also carry `description`, `readme`, `tags` and `intent`; the
runner ignores them. Blocks are referenced only by `type`;
that string is the join key into `blocks/manifest.json`.

Source: `types.ts` (`SurfaceReceipt`, `SurfaceBlockNode`), `run-app.ts` (`route()`).

## Atoms: how blocks reach the page

A pwapp ships no atom source. Of the nine atom kinds the contracts define
(`block`, `surface`, `capability`, `ui-appearance`, `pattern`, `icon-set`,
`connector`, `provider`, `auth-provider`), three travel in a built app as
compiled ESM: **blocks** (one bundle per block type any page uses, listed
in `blocks/manifest.json`), **connector/provider engines** (one per
declared connection, listed in `engines/manifest.json`) and, from 5.0,
**capability modules** (one per capability namespace the app calls, listed
in `capabilities/manifest.json`; see
[Capabilities](/authoring/define-capability)). Surfaces travel as receipts;
appearance travels as `appearance.json`.

Each `blocks/manifest.json` entry is a `DynamicBlockDescriptor`:

```json
{ "blockType": "navbar", "moduleUrl": "blocks/navbar.3f9c1a2b.mjs",
  "integrity": "<sha256 hex>", "execution": { "mode": "trusted", "profile": "native" },
  "publisher": "@pwpack/foundation", "publisherVerified": false,
  "definition": { "name": "navbar", "props": [] } }
```

(`definition.props` is the block's prop declarations, cut out here.)

`execution` is the build's decision for that module, made against exact pins
on the block's identity (app, pack, version, atom, pack digest, module
digest): `trusted` with the `native` profile runs in the page; a block of a
pack the build operator did not approve is drawn from its `view/1` data
(`isolated`, `view/1`) or refused at build time (`EXECUTION_BLOCKED`,
`PACK_NOT_APPROVED`). The runner follows it unless the host decides itself
with `authorizeBlock` (see [Self-hosting](/self-host#mounting-the-runner)).

A `moduleUrl` is relative to the app's folder — the folder that holds
`blocks/` and `engines/` — not to the page that runs the app. The runner makes
it absolute against that folder when it reads the manifest, so a page at
another path than the app's files (an app placed in a page elsewhere on the
site, or files on a CDN, passed as `runApp({ source, blocks, engines })`)
still loads every module from the app's folder.

Before evaluating a bundle the renderer fetches `moduleUrl`, hashes the bytes
with SHA-256 and compares them to `integrity` (hex, or SRI `sha256-<base64>`).
A missing or mismatching hash is a hard failure. Bundles keep `react`,
`@pwfabric/*` and `lit-html` external (a block may not import `zod`); the
shell's import map points those specifiers at `./shims/*.mjs`. `lit-html` is
named in the import map, and `shims/lit-html.mjs` written, only when a block
of the app imports it; it is never preloaded. (An app whose blocks import no
`lit-html` has no `lit-html` entry in its map, nor in the policy's hash of
it.)

`engines/manifest.json` entries are either **bundled** (`moduleUrl` +
`integrity`, same rule as blocks) or **declared** (an `engine` object and no
module — the runtime interprets it as data). Never both.

Source: `packages/contracts/src/fabric/atom.ts` (`ATOM_KINDS`, `classifyAtom`),
`packages/contracts/src/fabric/dynamic-artifact.ts` (`DynamicBlockDescriptor`),
`packages/runtime/src/render/dynamic-block-loader.ts` (`verifyIntegrity`),
`packages/core/src/blocks/host-imports.ts` (`BLOCK_HOST_IMPORTS`),
`types.ts` (`PwappEngineDescriptor`).

## The other envelope files

- **`navigation.json`** — `{ navbar: { links: [{ label, href }] } }`. A navbar
  block whose `props.links` is empty is filled from here (hrefs rewritten); one
  that already has links is left as authored. A project with no authored
  navigation gets one derived link per page, `href: "/<key>"`.
- **`appearance.json`** — the appearance config (`{ theme, styleVariables,
  darkTheme, … }`). The runner wraps a bare config as `{ config }` and passes
  it as the renderer's appearance override; an object that already has
  `config` passes through; anything else (including the legacy
  `{ use: 'default' }`) is ignored and each receipt's own `appearance` applies.
- **`connections.json`** — `{ connections: [{ name, connector?, config? }] }`.
  `name` is what engine entries bind to. Credential-like keys are never written.
- **`auth.json`** — only when the app has a way in. `provider` is
  `oauth2-pkce` for an external issuer (`issuer`, `clientId`, `scopes` — the
  publisher appends `offline_access` — and optional `audience`,
  `authorizeUrl`, `tokenUrl`); `password` for an app door that takes a
  password (`loginUrl`, `registerUrl`, `logoutUrl`, `sessionUrl`, plus any
  provider buttons); or `platform` for an app door with provider buttons only.
  Provider buttons are `providers: [{ method, label?, labelKey? }]` (the declared provider id and its words) with the app origin's
  `startUrl`, `gatewaySessionUrl` and `gatewayLogoutUrl`; `methods` copies the
  declaration. A `required` app with no way in ships no `auth.json`. See
  [Visitor sign-in](/self-host/session).

Source: `helpers.ts` (`assembleNav`), `run-app.ts` (`projectAppearanceRef`),
`types.ts` (`PwappNavigation`, `PwappConnections`, `PwappAuth`).

## From the built folder to `runApp`

A built app contains its shell; serving the folder is the whole self-host. `index.html` is, in essence:

```html
<link rel="stylesheet" href="./assets/theme.css" />
<script type="importmap">{ "imports": { "react": "./shims/react.mjs", "...": "..." } }</script>
<script async src="./assets/embed.js"></script>
<div id="root"><div id="pw-root" data-pw-static="home">…the page's first frame…</div></div>
<script type="module" src="./assets/boot.js"></script>
```

and `assets/boot.js` is:

```js
import { runApp } from './runner.js'

runApp({ manifestLocks: { blocks: '<sha256>', engines: '<sha256>' }, source: './pwpack',
  blocks: './blocks/', engines: './engines', renderer: './assets/embed.js', router: 'hash' })
```

The shell's own inline scripts are allowed by their hashes in the built
Content Security Policy, which blocks any other inline script.

`runApp` reads the envelope from `source`, mounts into `mount`, resolves the
router, and per route: fetches the receipt, rewrites hrefs, fills the navbar,
sets the title, and calls `window.PWFabric.render(...)` in `fat` mode with the
block manifest and appearance. The renderer is `embed.js`, which the runner
adds to the page the first time it draws one (a visitor held at the sign-in
gate never downloads it). The page that was drawn before is unmounted before
the next is drawn. When the app declares sign-in, receipts are fetched with
an `x-app-session` header; a plain static host ignores it.

Starting from a bare envelope instead, you must supply what a built app
ships: `embed.js`, `runner.js`, the shims and import map, and a
`blocks/manifest.json` pointing at bundles you host. Both come from
`@pwfabric/runner` (its `embed.js` and `static.js` entries); 5.0 removed the
separate `@pwfabric/embed` package.

Source: `run-app.ts` (`runApp`), `mount-app.ts`, `helpers.ts` (`fetchJson`),
`packages/cli/src/dev/shell.ts` (`buildShellHtml`, `bootScript`).

## Versioning

- `project.json.schemaVersion` is `"1.0.0"` in every envelope written today.
  The runner types it `string | number` and does not branch on it.
- There is **no contracts-version field** in the envelope. Compatibility is
  carried by the copies inside the built app: `assets/runner.js` and
  `assets/embed.js` are whatever `@pwfabric/runner` the builder used, and
  block bundles are pinned by hash. Rebuild an app to move it to a new
  engine; do not swap files in a built one (the hashes would no longer
  match).
- 5.0 dropped the 4.x fallback that read `surfaces/<key>.receipt.json` for a
  page `surfaceReceiptFiles` did not name: the map is required.

Source: `types.ts` (`PwappProject.schemaVersion`), `helpers.ts` (`receiptFilesOf`).

## Worked example

A two-page app on the foundation, built with `pwf build`. `pwpack/project.json`
(the app's words under `messages` cut short):

```json
{
  "schemaVersion": "1.0.0",
  "id": "@pwpack/local/example-analytics",
  "title": "Example Analytics",
  "locale": "en",
  "messages": { "notFound.title": "Page not found", "ui.menu.open": "Open menu" },
  "entrySurfaceId": "home",
  "surfaceOrder": ["home", "people"],
  "surfaceReceiptFiles": { "home": "surfaces/home.receipt.json", "people": "surfaces/people.receipt.json" }
}
```

`pwpack/navigation.json` is `{ "navbar": { "links": [ { "label": "Home",
"href": "/" }, { "label": "People", "href": "/people" } ] } }`.
`pwpack/surfaces/home.receipt.json`:

```json
{
  "title": "Home",
  "blocks": [
    {
      "id": "nav",
      "type": "navbar",
      "props": { "logoText": "Example Analytics", "links": [], "drawerChildren": ["nav-start"], "skipTo": "main" },
      "children": [
        { "id": "nav-start", "type": "button", "props": { "label": "See the people", "href": "/people", "variant": "primary", "size": "small" } }
      ]
    },
    {
      "id": "main",
      "type": "section",
      "props": { "landmark": "main" },
      "children": [
        { "id": "title", "type": "heading", "props": { "text": "Example Analytics", "level": "h1" } },
        { "id": "more", "type": "link", "props": { "text": "Who is on the team", "href": "/people" } }
      ]
    }
  ]
}
```

`blocks/manifest.json` lists `navbar`, `button`, `section`, `heading` and
`link` as in the descriptor above. Served in hash mode: `#/people` renders
`people.receipt.json`; the navbar's empty `links` are filled as `#/` and
`#/people`; the button's and the link's `href` become `#/people`;
`#/nowhere` renders the not-found page. The call to action is a child of the
navbar (foundation 4.1 has no `showCTA`): named in `drawerChildren`, it sits
in the bar on a wide screen and at the end of the drawer on a phone.

## Not the same thing: the pwpack source archive

A **pwpack** archive (`.pwpack`, see the `pwpack-format` document of the
[specification](/specification)) carries atom source trees under `atoms/`
(`atoms/blocks/`, `atoms/capabilities/`, `atoms/appearance/`,
`atoms/patterns/`, `atoms/icons/`, `atoms/connectors/`, `atoms/providers/`,
`atoms/auth/`, shared code under `atoms/lib/`) and the app's own files under
`app/` (`app/surfaces/` and the rest). 5.0 accepts this layout only: atom
families at the archive root are an error (`LAYOUT_ROOTLESS`,
`LAYOUT_MIXED`). A tool that
consumes it classifies each path into an atom kind (`classifyAtom` in
`atom.ts`) and compiles it. It is not an app envelope; the runner cannot run
it.

## Unverified

- The token keys inside `appearance.config.theme` are `SurfaceTheme` in
  contracts; not enumerated here, and the example leaves the object empty.
- How the runner absolutizes `media/<file>` refs against `source` was not traced.
