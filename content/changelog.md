---
title: Changelog
description: Where PWFabric's release history is kept — the GitHub releases of pwfabric/pwfabric, the changelog of each package, and the list of stable releases published there.
updated: 2026-12-19
---

# Changelog

The official record of PWFabric releases is the
[releases page of `pwfabric/pwfabric`](https://github.com/pwfabric/pwfabric/releases)
on GitHub. What changed in each version is written in the changelog of each
package, `packages/<name>/CHANGELOG.md` in the
[engine repository](https://github.com/pwfabric/pwfabric).

## Tags

| Tag | What it releases |
|---|---|
| `vX.Y.Z` | The core packages, released together under one version: `contracts`, `core`, `runtime`, `runner`, `compiler` and `pack` (up to 4.x also the `embed` shim, removed in 5.0) |
| `cli@X.Y.Z` | `@pwfabric/cli`, which has a version line of its own |
| `v…-next.N`, `cli@…-next.N` | An internal prerelease: not on npm, never `latest` |

How to install the current stable release, from the npm public registry,
is on the [Quickstart](/quickstart). What to change when you move
to a new major version is in the upgrade guides:
[Upgrading to 5](/upgrading-to-5), [Upgrading to 4](/upgrading-to-4), [Upgrading to 3.5](/upgrading-to-3-5) and
[Upgrading to 3.0](/upgrading-to-3).

## 5.1.0

Released 2026-12-19: the core packages as `v5.1.0` and `@pwfabric/cli` as
`cli@5.1.0`, with `@pwpack/foundation` 4.2.0 inside. One check is new and can
stop a build: the first item below.

- **Sign-in methods are checked.** A `methods` in `auth.json` that names
  anything but `password` is an error, `AUTH_METHOD_INVALID`. An app that
  still names `google` or `github` stops building until it declares the
  sign-in under `providers`, or removes the name.
- **The visitor's language at the issuer.** The sign-in of an `external` app
  sends the locale the page is drawn in as `ui_locales`.
- **Account addresses as words.** `profileHref` and the `href` of an account
  link may be `{{t('…')}}`, so each language opens its own address.
- **`urlEncode(value)`** in an expression writes one value into an address
  whole: `/search?q={{urlEncode(state.q)}}`.
- **Local sign-in.** The stand-in issuer of `pwf dev` and `pwf run` signs a
  visitor in again.
- **Forms.** A form's `onSubmitAction` reads expressions (foundation 4.2.0).
- **Validation.** `pwf validate` reports an `app/host.mjs` that does not
  compile (`HOST_MODULE_INVALID`), and `pwf build` reports a `repeat` with no
  `children` as the warning it is.
- **The runtime contract** is `5.1`. A pack that declares `"runtime": "5"` or
  `"5.0"` is accepted as before.

## 5.0.1

Released 2026-12-18: the core packages as `v5.0.1` and `@pwfabric/cli` as
`cli@5.0.1`. It adds to 5.0.0 and removes nothing.

- **Files straight to storage.** A `rest` source takes
  `upload: { path, origins? }`: the browser sends a written file to an
  address your server signs ([Data and receipts](/self-host/data)).
- **Pictures from a connection.** A connection declares `origins` (`img`,
  `media`, `frame`), the hosts its data points at, and the build adds them to
  the app's content security policy.
- **A host hook.** An app may ship `app/host.mjs`, which exports
  `interaction` and `onInstance`; the build bundles it and the boot module
  passes them to `runApp`.
- **Expressions** take object literals: `{{t('cart.count', { n: items.length })}}`.
  A `}` right before the closing `}}` needs a space between.
- **Account links** written as `{{t('nav.orders')}}` are shown in the
  visitor's language.
- **Interaction.** An action may take bounded array inputs, `navigate_page`
  takes a `query`, and a mount block runs an action with `ctx.perform` and
  learns how it ended.
- **Validation.** A `repeat` on a block with no `children` is a warning
  (`BLOCK_REPEAT_INVALID`), and `pwf validate` reports what the build reports
  about `connections.json`.

## 5.0.0

Released 2026-12-18: the core packages as `v5.0.0` and `@pwfabric/cli` as
`cli@5.0.0`, on the npm public registry. The
package changelogs say what each package changes; the engine's
[`MIGRATION-5.md`](https://github.com/pwfabric/pwfabric/blob/main/MIGRATION-5.md)
and [Upgrading to 5](/upgrading-to-5) are the summary for a move from 4.x.

- **Identity.** A `pwpack.json` declares `"formatVersion": "1.3"` (or a later
  `1.x`) and `"runtime": "5"`; the runtime contract is `5.0`, and a pack of
  runtime 4 is refused (`RUNTIME_UNSUPPORTED`). Atoms sit under `atoms/`
  only; the rootless layout is an error.
- **Pins and trust.** A pinned pack builds only when its cached content
  matches its pin (`PACK_PIN_MISMATCH`, `PACK_PIN_UNHASHED`). A build
  operator narrows trust with `PWF_TRUSTED_PACKS` or
  `PWF_TRUSTED_PACKS_FILE`.
- **Events and lists.** Events are named `<namespace>:<name>`
  (`block:click`); `repeat` on any block, with `repeatEmpty` and
  `repeatLoading`, replaces the `repeater` block.
- **Blocks and capabilities.** A block may export `mount` (and `html` for
  its first frame) instead of a React component, and declares the events it
  emits in `definition.events`. A capability atom names a `namespace` and
  exports `helpers` and `actions` that an app calls.
- **Removed.** `@pwfabric/embed` (import `@pwfabric/runner/embed`) and
  `@pwfabric/authoring`; `@pwfabric/core/monitoring`, `NextImageAdapter` and
  the registry singletons.
- **The CLI.** `pwf create` stands a new app on the foundation that ships
  with `pwf`, `@pwpack/foundation` 4.1.3 (Apache-2.0): no sign-in, no
  network. The static first paint runs in an isolated sandbox.

## Stable releases

Every stable release on the releases page, newest first, with the date
GitHub shows for it (UTC). Prereleases are on the releases page only.

| Release | Published |
|---|---|
| [`cli@5.1.0`](https://github.com/pwfabric/pwfabric/releases/tag/cli%405.1.0) | 2026-12-19 |
| [`v5.1.0`](https://github.com/pwfabric/pwfabric/releases/tag/v5.1.0) | 2026-12-19 |
| [`cli@5.0.1`](https://github.com/pwfabric/pwfabric/releases/tag/cli%405.0.1) | 2026-12-18 |
| [`v5.0.1`](https://github.com/pwfabric/pwfabric/releases/tag/v5.0.1) | 2026-12-18 |
| [`cli@5.0.0`](https://github.com/pwfabric/pwfabric/releases/tag/cli%405.0.0) | 2026-12-18 |
| [`v5.0.0`](https://github.com/pwfabric/pwfabric/releases/tag/v5.0.0) | 2026-12-18 |
| [`cli@4.4.0`](https://github.com/pwfabric/pwfabric/releases/tag/cli%404.4.0) | 2026-12-14 |
| [`v4.4.0`](https://github.com/pwfabric/pwfabric/releases/tag/v4.4.0) | 2026-12-14 |
| [`v4.3.0`](https://github.com/pwfabric/pwfabric/releases/tag/v4.3.0) | 2026-12-13 |
| [`v4.2.0`](https://github.com/pwfabric/pwfabric/releases/tag/v4.2.0) | 2026-12-13 |
| [`v4.1.1`](https://github.com/pwfabric/pwfabric/releases/tag/v4.1.1) | 2026-12-13 |
| [`v4.1.0`](https://github.com/pwfabric/pwfabric/releases/tag/v4.1.0) | 2026-12-13 |
| [`v4.0.0`](https://github.com/pwfabric/pwfabric/releases/tag/v4.0.0) | 2026-12-12 |
| [`v3.15.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.15.0) | 2026-12-08 |
| [`v3.14.3`](https://github.com/pwfabric/pwfabric/releases/tag/v3.14.3) | 2026-12-08 |
| [`v3.14.2`](https://github.com/pwfabric/pwfabric/releases/tag/v3.14.2) | 2026-12-07 |
| [`v3.14.1`](https://github.com/pwfabric/pwfabric/releases/tag/v3.14.1) | 2026-12-07 |
| [`v3.14.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.14.0) | 2026-12-07 |
| [`v3.13.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.13.0) | 2026-12-06 |
| [`v3.12.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.12.0) | 2026-12-04 |
| [`v3.11.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.11.0) | 2026-12-01 |
| [`v3.10.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.10.0) | 2026-11-30 |
| [`v3.9.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.9.0) | 2026-11-29 |
| [`v3.8.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.8.0) | 2026-11-28 |
| [`v3.7.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.7.0) | 2026-11-28 |
| [`v3.6.1`](https://github.com/pwfabric/pwfabric/releases/tag/v3.6.1) | 2026-11-27 |
| [`v3.6.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.6.0) | 2026-11-24 |
| [`v3.5.1`](https://github.com/pwfabric/pwfabric/releases/tag/v3.5.1) | 2026-11-23 |
| [`v3.5.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.5.0) | 2026-11-22 |
| [`v3.4.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.4.0) | 2026-11-20 |
| [`v3.3.1`](https://github.com/pwfabric/pwfabric/releases/tag/v3.3.1) | 2026-11-20 |
| [`v3.3.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.3.0) | 2026-11-20 |
| [`v3.2.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.2.0) | 2026-11-20 |
| [`v3.1.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.1.0) | 2026-11-19 |
| [`v3.0.1`](https://github.com/pwfabric/pwfabric/releases/tag/v3.0.1) | 2026-11-18 |
| [`v3.0.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.0.0) | 2026-11-18 |
| [`v2.2.0`](https://github.com/pwfabric/pwfabric/releases/tag/v2.2.0) | 2026-11-17 |
| [`v2.1.0`](https://github.com/pwfabric/pwfabric/releases/tag/v2.1.0) | 2026-11-17 |
| [`v2.0.0`](https://github.com/pwfabric/pwfabric/releases/tag/v2.0.0) | 2026-11-16 |
| [`v1.2.0`](https://github.com/pwfabric/pwfabric/releases/tag/v1.2.0) | 2026-11-09 |
| [`v1.1.0`](https://github.com/pwfabric/pwfabric/releases/tag/v1.1.0) | 2026-10-19 |
| [`v1.0.0`](https://github.com/pwfabric/pwfabric/releases/tag/v1.0.0) | 2026-10-11 |
