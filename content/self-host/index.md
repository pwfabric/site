---
title: Self-hosting
description: Run a pwapp on your own static host — what the runner needs from the host, and which protocols a server must speak when the app needs data or sign-in.
updated: 2026-12-18
---

# Self-hosting a pwapp

A PWFabric app in its runnable form is a `pwapp`, and it runs on any static
host with `@pwfabric/runner`. The runner is a browser ES
module: it fetches the app's declaration files, mounts the renderer, and adds
routing, navigation and visitor sign-in. No build step, no Node process.

How far a self-host goes depends on what the app needs:

| The app… | Runs where | What is on the wire |
|---|---|---|
| is static — pages, content, appearance | anywhere that serves files | nothing; the host is enough |
| reads or writes data — lists, forms, entities | anywhere, plus an API | the data protocol — see [Data and receipts](/self-host/data) |
| gates pages behind visitor sign-in | anywhere, plus an issuer or session server | the session protocol — see [Visitor sign-in](/self-host/session) |

The first row needs only this page. The other two need a server that speaks the
documented protocol; its address is part of the app's own files, so any
implementation will do.

## What a built app contains

A built app is a complete, runnable folder: the app files, the block bundles,
and a copy of the runner. `pwf build` writes one; any other tool that builds
PWFabric apps writes the same layout. The app's source (a `pwpack`) has no
engine in it and is not runnable on its own.

Inside the folder, the runner reads plain JSON files and resolves blocks from a
manifest next to them (the asset names carry a content hash, `runner.<hash>.js`):

```text
index.html            ← the shell: import map, the first frame, mount point
_headers              ← the app's Content Security Policy, for hosts that read it
publish.json          ← what was built: atoms, hashes, the policy
assets/
  runner.js           ← @pwfabric/runner, copied in
  boot.js             ← starts the runner: calls runApp() with the manifest locks
  embed.js, theme.css ← the renderer (@pwfabric/runner/embed) and the theme
shims/                ← import-map targets the bundles resolve against
pwpack/
  project.json        ← the app: pages and their receipt files (required)
  navigation.json     ← menus (optional)
  appearance.json     ← theme tokens (optional)
  auth.json           ← sign-in declaration (optional)
  connections.json    ← data connections (optional)
  surfaces/           ← one receipt per page
blocks/
  manifest.json       ← which block bundles exist, their hashes and execution decision
  …                   ← the bundles themselves
engines/
  manifest.json       ← connector engines (optional)
capabilities/
  manifest.json       ← the capability modules the app calls (only when it calls one)
  …                   ← the modules themselves
LICENSES/             ← the engine's licence texts and third-party notices
```

The exact shape of each file is in [The envelope](/self-host/envelope).

The runner asks for `auth.json` only when `project.json` declares an
identity; every optional file that is missing is read as absent.
`project.json` must name every page's receipt in `surfaceReceiptFiles`: the
5.0 runner infers no path.

Source: `packages/runner/src/load-envelope.ts` (`loadEnvelope`),
`packages/runner/src/helpers.ts` (`receiptFilesOf`),
`packages/cli/src/dev/assemble.ts` (the files `pwf build` writes).

## Mounting the runner

A built app already contains an `index.html` that does this; it is shown here,
cut down, so you know what to keep when you replace the shell with your own
page:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta http-equiv="Content-Security-Policy" content="…" />
    <link rel="stylesheet" href="./assets/theme.css" />
    <script type="importmap">{ "imports": { … } }</script>
    <link rel="modulepreload" href="./assets/runner.js" />
    <script async src="./assets/embed.js"></script>
  </head>
  <body>
    <div id="root"><div id="pw-root" data-pw-static="home">…the first frame…</div></div>
    <script type="module" src="./assets/boot.js"></script>
  </body>
</html>
```

`assets/boot.js` is the module that starts the app:

```js
import { runApp } from './runner.js'

runApp({
  manifestLocks: { blocks: '<sha256>', engines: '<sha256>', capabilities: '<sha256>' },
  source: './pwpack', blocks: './blocks/', engines: './engines',
  renderer: './assets/embed.js', router: 'hash',
})
```

The shell's few inline scripts (the import map, the colour-scheme choice and
the first-frame swap) are allowed by their hashes in the app's Content
Security Policy, and nothing else inline is: an inline `runApp()` call would
be blocked, so put your own start-up code in a file like `boot.js`. The
renderer seeds the shared globals the block bundles read; there is no
separate seed script.

Source: `packages/cli/src/dev/shell.ts` (`buildShellHtml`, `bootScript`).

`runApp()` takes an options object. Every path has a default that matches
the folder layout above.

| Option | Default | Meaning |
|---|---|---|
| `source` | `'./pwpack'` | folder path or absolute URL of the app files |
| `blocks` | `'./blocks/'` | folder holding the block `manifest.json` |
| `engines` | `'./engines'` | folder holding the connector-engine `manifest.json` |
| `renderer` | `'./assets/embed.js'` | the renderer script; the runner adds it to the page the first time it draws one |
| `router` | `'hash'` | `'hash'`, `'path'` or `'auto'` — see routing |
| `mount` | `'#root'` | selector of the element the app renders into |
| `version` | none | the publish this page belongs to; every file read under `source` (envelope JSON, receipts) is asked for as `?v=<version>`, so a cache never mixes two publishes |
| `manifestLocks` | none | `{ blocks, engines, capabilities? }`, the SHA-256 of each manifest; `pwf build` writes them. With them, a manifest that does not hash to its lock stops the app before it mounts |
| `authorizeBlock` | `defaultBlockDecision` | the host's decision for each block module: `'trusted'`, `'isolated'` or `'blocked'` (below) |

**Which block code runs.** By default (`defaultBlockDecision`) a block module
needs an `integrity`, which the renderer checks against the bytes before
evaluating them, and the build's own decision in `blocks/manifest.json`
(`execution`) is followed: `trusted` + `native` loads, and so does
`isolated` + `view/1` (a block of a pack the build draws from its `view.json`
data only); anything else is blocked. A blocked block type is said
on the console, never dropped silently. The build makes that decision from
the packs it trusts: without an operator policy every pinned pack that
matches its pin is trusted, and a build operator narrows it with
`PWF_TRUSTED_PACKS` (see [Upgrading to 5.0](/upgrading-to-5)).

Source: `packages/runner/src/types.ts` (`RunAppOptions`),
`packages/runner/src/run-app.ts`, `packages/runner/src/block-registry.ts`
(`defaultBlockDecision`, `authorizedBlocks`).

## Mounting apps into a page

`runApp` takes over a whole document. A host that shows an app inside a page
of its own, or several apps side by side, uses `mountApp` instead:

```js
mountApp({ target, source, blocks, address, session, services, appearance, onTitle, onNavigate, onError })
```

`target` is an element of the host's page; `runApp` is `mountApp` plus the
document, the browser address and the dynamic block source, and its options
and behaviour are unchanged. The app never touches `location`, `history` or
`document`: the host gives it an **address adapter** (`memoryAddress`,
`hashAddress`, `pathAddress` or `prefixedAddress`) and the app's router,
`createHostedRouter`, reads and writes the host's address through it. Links the
app wrote as absolute paths are its own addresses, and an unmounted app tells
the host nothing. Each mounted app has its own host record (`hostOf`,
`registerHost`), not module state.

Blocks come from one of two sources: `dynamicBlocks` (fetch, hash check and a
`blob:` import, as a standalone page does) or `staticBlocks` (modules the host
already carries: nothing is fetched or evaluated from the app's folder).
`authorizedBlocks(registry, authorize)` puts a host's decision in front of
either, and `mountApp` also takes `authorizeBlock`, `authorizeEngine` (for a
bundled connector engine) and `capabilities` (the app's capability modules,
loaded and verified before the first page is drawn).

**The app folder.** `pwf build --out-app <folder>` writes an app a host can
open: `app.json` and `pwpack/` (see [`pwf build`](/cli#pwf-build)).
`parseAppManifest` reads `app.json`, and one check, `checkApp`, decides
whether the host can open the app, from the host's declared capabilities
(identity, issuer, scopes, the scopes it can ask consent for, server, engine
version, blocks, groups): `opens`, `needs-consent`, `separate-sign-in`,
`unsupported-here`, `needs-newer-hub` or `no-access`. `requires.resources`
lists the API addresses a token may be handed out for; it is required when
`scopes` are asked for, and there is no default resource. `scopedSession` hands
a child app a token only for the resources it declared (a request that names
none is answered for the first), no door token and no sign-in of its own.

**The app library.** `createAppLibrary` with a source such as
`httpLibrarySource` lists the apps of a folder of app folders as cards (one
`app.json` read per app), checks one with `library.check(appId)` and opens it
with `open(appId, …)`. An app whose `audience` names groups is hidden from
people outside them, and is not opened by its address either. Per app the host
sets `host.followTheme` and `host.followLanguage` (and `followColorScheme`);
embedded services let the host's own bell and account menu replace the app's.
An app id must be a plain folder name before the library opens it.

Since 5.5.0 the library's defaults are closed. A token of the host's session
goes only to the web address of the resource it is for, and an engine module
named in an app's folder is not loaded. The host allows more itself:

- `tokenAddresses: ['https://api.example.com/v1']` lists the addresses its
  tokens may be sent to. The list replaces the default, so name every address
  the library's apps use. It is needed when a resource is no web address
  (`api://…`) or an API answers at another address than its resource. A host
  whose session answers every resource with the same token should set it in any
  case.
- `authorizeEngine: (entry, appId) => …` decides which engine modules run.

A refused connection answers an error, and the console names the address or the
module and the setting to add. `mountApp` takes `authorizeTokenAddress`;
without it, `mountApp` and `runApp` are as before.

**Links between apps.** `app:<appId>/<page>` links to a sibling app: the host
resolves it (`toHref.app`, `AppLinks`), or `navigation.json` `apps` does; an
unknown app leaves the link as written.

**Editing an app's files from a block.** An administration block that lets
people change the app's declared files in a library calls
`globalThis.__pwfabric_appfiles_io`, `{ policy(), bundled(file), read(file),
write(file, text) }`. The block never fetches and never sees a token: `write`
takes only a declared path, judges the text against the shipped copy with the
app's edit policy (`@pwfabric/contracts/edit-policy`, `checkEditedFile`), and
then saves it with the signed-in user's own token.

## Routing on a static host

The default router is `hash`: routes live after `#` in the URL, which works on
every static host without configuration.

`path` routing gives clean URLs, `/<page>/`. `pwf build --router path` writes
every page as a document of its own — `index.html` for the entry page,
`<page>/index.html` for every other, and `404.html` for an address that names
no page — so the folder needs no host configuration: Cloudflare Pages,
Netlify, GitHub Pages, S3 and the like serve a folder's `index.html` at the
folder's address (sending `/<page>` on to `/<page>/` or serving it in place),
and serve `404.html` with status 404 for any path no file answers. A host
that does not serve `404.html` by itself must be told to. Each document
declares the app's base with `<base href="/">` (`--base /sub/path/` for a
sub-path) — the shell addresses its scripts relatively (`./assets/boot.js`) —
and `boot.js` passes `router: 'path'`. A host that instead answers every path
with `index.html` (an "SPA fallback") still works: the first-paint script
swaps in the page the address names, but an unknown address then answers 200.
`router: 'auto'` picks `path` only when `history.pushState` works **and** the
page declares it:

```html
<meta name="pw-router" content="path" />
```

otherwise `auto` routes by `hash`. `pwf build --router auto` writes the base,
this meta and the page documents for you.

Source: `packages/runner/src/types.ts` (`router`),
`packages/runner/src/router.ts`.

## When the app talks to a server

A static app makes no request beyond its own files. Two things do, and each has
its own page:

- **Data.** When a surface binds to an entity, the runtime sends the query to
  the configured API base: the app's own records are read and written at
  `<api base>/records/<Entity>` (`GET` lists, `GET …/<id>` reads one, `POST`,
  `PATCH` and `DELETE` write). `/_host/records/...` is that API as `pwf dev`
  serves it (and `pwf run`, read-only, for an app folder). Every call and
  answer, which your host must serve the same way, is in
  [the records protocol](/self-host/data#the-endpoint-table).
- **Sign-in.** When a page is auth-gated, the runner opens one of two doors,
  chosen by the app's identity topology: a PKCE flow against an external OIDC
  issuer, or a session server's app-session endpoints. The endpoints, the
  token, and where the session lives are in the
  [session protocol](/self-host/session).

These pages are written from source and cite it. A citation that is a file
path points into the engine repository
([pwfabric/pwfabric](https://github.com/pwfabric/pwfabric)). The server side is
described by the behaviour a host must implement, not by any one
implementation; the normative versions are the `session-protocol` and
`data-protocol` documents of the [specification](/specification).
