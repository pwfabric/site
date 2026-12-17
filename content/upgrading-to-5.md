---
title: Upgrading to 5
description: What changes for an app, a pack, a block and a host moving to PWFabric 5.0 — runtime "5" and format 1.3, pins and pack trust, namespaced events, repeat in place of the repeater, the open foundation 4.1 and its plain navbar, removed packages and APIs.
updated: 2026-12-18
---

# Upgrading to 5

PWFabric 5.0 is a prerelease: the command line reports `5.0.0-next.0`, and
the latest stable release on npm is 4.4.0. This page is written from the
engine's own migration guide,
[`MIGRATION-5.md`](https://github.com/pwfabric/pwfabric/blob/main/MIGRATION-5.md),
and the 5.0 changelogs.

5.0 removes what 4.x kept for older folders and adds explicit trust. Rebuild
from a separate copy of the source and keep a working 4.x delivery until the
5.0 build checks out. A published static app already carries its own runner
and renderer: rebuild it, do not swap files in it (the asset hashes would no
longer match).

The runtime contract (`5.0`), the pwpack format (`1.3`), the project envelope
and the Interaction protocol (`1.0`) are versioned separately. Nothing here
needs a hosted service or an account.

## The short list

| Area | 4.x | 5.0 |
|---|---|---|
| Identity | `"engines": { "pwfabric": ">=4.0 <5" }` or `"runtime": "4"` | `"formatVersion": "1.3"`, `"runtime": "5"`; `engines` alone no longer builds |
| Layout | atom families at the root were still read | everything under `atoms/`, shared code under `atoms/lib/` (`LAYOUT_ROOTLESS`, `LAYOUT_MIXED`) |
| Pins | a pinned pack was compiled as cached | only when its cache matches its pin (`PACK_PIN_MISMATCH`, `PACK_PIN_UNHASHED`) |
| Trust | — | `PWF_TRUSTED_PACKS` / `PWF_TRUSTED_PACKS_FILE` for a build operator |
| Events | `block.click`, `click`, `canonicalType` | `block:click` (`<namespace>:<name>`) only |
| Lists | the `repeater` block | `repeat` on any block, with `repeatEmpty` and `repeatLoading` |
| Navbar | CTA, secondary CTA and social props | children, named in `drawerChildren` / `menuChildren` |
| Foundation | proprietary, from the PhiWebs market | 4.1.0, Apache-2.0, ships inside `@pwfabric/cli` |
| Packages | `@pwfabric/embed`, `@pwfabric/authoring` | removed; the renderer is `@pwfabric/runner/embed` |

## 1. `pwpack.json`

Every app and pack declares format `1.3` (or a later `1.x`) and the runtime
contract it is made for. Remove `engines`.

Before (4.x):

```json
{
  "id": "@pwpack/local/my-app",
  "version": "1.4.0",
  "formatVersion": "1.1",
  "engines": { "pwfabric": ">=4.0 <5" },
  "requires": [{ "id": "@pwpack/foundation", "range": "^3.0.0" }]
}
```

After (5.0):

```json
{
  "id": "@pwpack/local/my-app",
  "version": "1.5.0",
  "formatVersion": "1.3",
  "runtime": "5",
  "requires": [{ "id": "@pwpack/foundation", "range": "^4.1.0" }]
}
```

Write `"5.0"` instead of `"5"` when the folder needs a minor of the
contract. A folder that still names only `engines` is refused:
`pwf validate` reports `RUNTIME_UNSUPPORTED` and `RUNTIME_NOT_DECLARED`
(and `ENGINE_RANGE_EXCLUDED` for a range that stops before 5). A pack of
runtime 4 is refused too. A `pwpack.json` `category`, when given, is one of
seven kinds: `foundation`, `widgets`, `themes`, `patterns`, `connectors`,
`capabilities`, `solutions`.

Bump the version of every pack you change, then run `pwf add` on it again so
its pin carries the new hash. `pwf add` keeps a `requires` range you wrote
when the installed version satisfies it (`^4.1.0` stays `^4.1.0`); it writes
`^<major>.0.0` otherwise.

## 2. Layout

Every atom family sits under `atoms/` (`atoms/blocks/`, `atoms/appearance/`,
`atoms/patterns/` …), shared code under `atoms/lib/`, page receipts under
`app/surfaces/`. Families at the root are an error (`LAYOUT_ROOTLESS`, or
`LAYOUT_MIXED` when both forms are present). A root `package.json` is
tooling, never the folder's identity. `pwf page add --pattern` reads patterns
from `atoms/patterns/` only.

## 3. Pins and trust

A pinned pack is compiled only when its cached content in `.pwf/packs/`
matches the pin `pwf add` wrote: a pin without a hash is `PACK_PIN_UNHASHED`,
a cache that changed is `PACK_PIN_MISMATCH`. Never edit `.pwf/packs/`; run
`pwf add <pack>` again instead.

Without an operator policy, every pack that matches its pin is trusted. A
build operator (a hosted builder, a CI) narrows that with
`PWF_TRUSTED_PACKS` (a list of pack digests, as `pwf pack` prints them) or
`PWF_TRUSTED_PACKS_FILE` (a file of them). Only the listed packs then run
natively; a pack with a `view/1` rendering for every block is drawn from that
data only (`PACK_VIEW_ONLY`, a note); any other is `PACK_NOT_APPROVED`. A
malformed list is `TRUST_POLICY_INVALID`. The list comes from outside the app
tree: an app cannot trust itself.

```bash
PWF_TRUSTED_PACKS=sha256:31e3988b5fdf81c2dac7f90728d81811c0c492931caf4cf27734ce08657cc7fc pwf build
```

## 4. Events

Name every event `<namespace>:<name>`, in blocks and in behaviors. A dotted
(`block.click`) or bare (`click`) name reaches no behavior; the renderer says
so once per name on the console. Hosts read `event.type`; `canonicalType` is
gone.

Before (4.x):

```json
{ "id": "reload", "event": "block.click", "targetBlockId": "refresh", "actions": [{ "type": "refreshAll" }] }
```

After (5.0):

```json
{ "id": "reload", "event": "block:click", "targetBlockId": "refresh", "actions": [{ "type": "refreshAll" }] }
```

A block declares the events it emits in its manifest's `definition.events`
(`{ "name": "block:click", "description": "…" }`); a bad list is
`BLOCK_EVENT_INVALID`.

## 5. Lists: `repeat` in place of `repeater`

The `repeater` block is gone. Put `repeat` on any block: its children are the
template drawn once per element, with `{{item.*}}` and `{{index}}` in scope.
`repeatEmpty` is what it draws when the list is empty, and `repeatLoading`
the skeleton it draws `count` times while `when` is true. A page that still
places a `repeater` fails with `UNKNOWN_BLOCK_TYPE`.

Before (4.x):

```json
{
  "id": "products",
  "type": "repeater",
  "repeat": "{{products}}",
  "props": { "loadingWhen": "{{__loading.products}}", "emptyText": "No products yet." },
  "children": [
    { "id": "product-name", "type": "heading", "props": { "text": "{{item.name}}", "level": "h2" } }
  ]
}
```

After (5.0):

```json
{
  "id": "products",
  "type": "container",
  "props": { "direction": "column", "gap": "md" },
  "repeat": "{{products}}",
  "repeatLoading": { "when": "{{__loading.products}}", "count": 3, "blocks": [{ "id": "product-skeleton", "type": "skeleton" }] },
  "repeatEmpty": [{ "id": "no-products", "type": "text", "props": { "content": "No products yet." } }],
  "children": [
    {
      "id": "product",
      "type": "card",
      "children": [
        { "id": "product-name", "type": "heading", "props": { "text": "{{item.name}}", "level": "h2" } },
        { "id": "product-summary", "type": "text", "props": { "content": "{{item.summary}}" } }
      ]
    }
  ]
}
```

Foundation's `table` no longer sorts or filters rows by itself: give it
`sortStateKey` / `filterStateKey`, which receive the request, and bind its
`data` to `{{sortBy(...)}}` / `{{search(...)}}`, the expression helpers that
sort and search a list. A money column is `type: "currency"`.

## 6. The navbar

Foundation 4.1's `navbar` (block version 3.0.0) is a plain navigation block.
It keeps `logoSrc`, `logoText`, `logoHref`, `logoHeight`, `logoCarriesName`,
`links`, `drawerLinks`, `menuChildren`, `alignment`, `backgroundColor`,
`contentMaxWidth`, `skipTo`, `showSearch` and `searchPlaceholder`, and adds
`drawerChildren`. A call to action is a child: foundation's `button` and
`link` can sit in the navbar.

| Removed | Replaced by |
|---|---|
| `showCTA`, `ctaLabel`, `ctaHref` | a child `{ "type": "button", "props": { "label", "href", "variant": "primary", "size": "small" } }` |
| `narrowCta: "bar"` | nothing: a child no list names stays beside the menu button on a phone |
| `narrowCta: "menu"` | the child's id in `drawerChildren` |
| `secondaryCtaLabel`, `secondaryCtaHref` | a `variant: "ghost"` button child, its id in `menuChildren` |
| `socialLinks` | `link` children with `icon`, `href` and `ariaLabel`, their ids in `menuChildren` |
| `logoTagline`, `secondaryLogoText`, `rightInfo` | no counterpart: write the words on the page |
| the `buttonRadius` look token | set the radius on the button's own tokens or style (a theme that still sets it gets `THEME_BLOCK_TOKEN_UNKNOWN`) |

Before (4.x):

```json
{
  "id": "nav",
  "type": "navbar",
  "props": {
    "logoText": "Acme",
    "showCTA": true,
    "ctaLabel": "Start free",
    "ctaHref": "/signup",
    "narrowCta": "menu",
    "secondaryCtaLabel": "Read the docs",
    "secondaryCtaHref": "/docs",
    "socialLinks": [{ "icon": "github", "href": "https://github.com/acme" }]
  }
}
```

After (5.0):

```json
{
  "id": "nav",
  "type": "navbar",
  "props": { "logoText": "Acme", "drawerChildren": ["nav-start"], "menuChildren": ["nav-docs", "nav-github"] },
  "children": [
    { "id": "nav-start", "type": "button", "props": { "label": "Start free", "href": "/signup", "variant": "primary", "size": "small" } },
    { "id": "nav-docs", "type": "button", "props": { "label": "Read the docs", "href": "/docs", "variant": "ghost", "size": "small" } },
    { "id": "nav-github", "type": "link", "props": { "href": "https://github.com/acme", "icon": "github", "ariaLabel": "Acme on GitHub" } }
  ]
}
```

A removed prop left in a receipt is a `BLOCK_PROP_UNKNOWN` warning, and the
block ignores it. The `github` icon is no longer foundation's (see below):
the app draws it as its own `app/icons/github.svg`, or `pwf validate` warns
`ICON_UNKNOWN` and an empty circle is drawn.

## 7. Foundation 4.1

Foundation is open: `@pwpack/foundation` 4.1.0 is under the Apache License
2.0 and ships inside `@pwfabric/cli` as `foundation/foundation.pwpack`.
`pwf create` stands a new app on it with no sign-in and no network. Its
source is `packs/foundation` in the
[engine repository](https://github.com/pwfabric/pwfabric). What left it:

- **Frames and patterns.** The `shell-*`, `layout-*` and `weave-*` frames are
  no longer foundation's; they are in the PhiWebs patterns pack, a
  proprietary product of the [PhiWebs](https://phiwebs.com) Market, beside a
  marketing header (`navbar-marketing`).
- **Brand icons.** `facebook`, `github`, `instagram`, `linkedin`, `twitter`
  and `youtube` left the icon set. An app that names one adds its own icon
  file under `app/icons/` (`x` stays: it is the close icon). A pinned pack's
  own icon set reaches the blocks for the icons the app names.
- **Blocks.** `repeater` is gone (§5), and so is `back-to-top`: place a
  `link` with an `icon` to `#top` instead. `money`, `copy-button`,
  `otp-input` and `consent-banner` are no longer foundation's; they are in
  the PhiWebs widgets pack.
- **Themes.** Foundation carries one theme, `theme-base`, with its dark mode.

Foundation 4.1.0 adds `spacer` (an empty block that holds space) and `field`
(a label, a hint and an error for a control that has none of its own).
See [Foundation](/foundation) and [Packs](/packs).

## 8. Blocks

Declare props in `manifest.json` (`definition.props`) and write
`component.tsx`; a default export in source is fine, the compiler emits
`Component`. `@pwfabric/authoring` (`defineBlock`, `defineFactory`) and its
`__pwfabric_sdk` global are gone, and a prebuilt module must export
`Component`. A block may also export `mount` (with `html` and `sizing`)
instead of a React component. See [Writing a block](/authoring/define-block).

Block styles are shared: a block's `<style>` whose `url()`s mean the same on
every page (`data:`, `https://` or root-relative) moves into
`assets/frame.css`, and rules a block repeats on one page are sent once. The
page weights [`pwf check --weight`](/cli#pwf-check) reports change with it.

## 9. Capabilities

A capability atom is callable: its `manifest.json` gives a `namespace` and
its `helpers` and `actions` (`{ name, description }`), and `handler.ts`
exports `helpers` and `actions`. Apps call `{{<namespace>.<helper>(…)}}` and
run `{ "type": "capability", "capability": "<namespace>", "action": "<name>" }`.
A 4.x capability atom (no namespace) is never shipped. Its id is
`capability.<name>`, no longer `platform/<name>`. See
[Capabilities](/authoring/define-capability).

## 10. Runtime API and hosts

- Create a registry per app with `createBlockRegistry()` and pass
  `registryMetaProvider(registry)` to `createCompositionRuleEngine`; the
  singletons are gone, and `canInsertBlock`, `canMoveBlock` and
  `validateBlockTree` take the engine. The root no longer exports the 4.x
  task executor. Code without React imports `@pwfabric/runtime/headless`.
- Removed: `NextImageAdapter` (implement `ImageAdapter` in your host),
  `useInstalledAtoms`, `resolveCapability` / `listCapabilities`, and the
  subpaths `@pwfabric/runtime/entity/postgres`, `/seo`, `/analytics`,
  `/perf`, `/platform-capabilities` and `@pwfabric/core/monitoring`.
  `auth.json` `redirectPath` is no longer read.
- Import the renderer from `@pwfabric/runner/embed`: `@pwfabric/embed` is
  removed.
- `project.json` must carry `surfaceReceiptFiles` for every page; no path is
  inferred.
- `mountApp` and `runApp` trust a block or engine module that has an
  integrity, which the renderer verifies, and block one that has none; pass
  `authorizeBlock` / `authorizeEngine` to decide yourself. `pwf build` writes
  `manifestLocks` into the boot script, so the runner checks the blocks and
  engines manifests before it mounts.

A host that runs `pwf` from a linked engine checkout, or paints in a sandbox
that may not start programs, has two more notes in
[`MIGRATION-5.md`](https://github.com/pwfabric/pwfabric/blob/main/MIGRATION-5.md).

## 11. Check

Run `pwf validate`, `pwf pack` and `pwf build`, then check bindings,
permissions, theme, navigation and data writes against the environment you
deploy to. A version field changed by hand is not a migration.
