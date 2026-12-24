---
title: Examples
description: The complete PWFabric apps and documents you can read today — the specification's round-trip apps, its valid and invalid examples, and the worked examples in this documentation.
updated: 2026-12-24
---

# Examples

The examples below are public and complete. Each is a real app folder or
document, small enough to read in one sitting.

## Round-trip apps

The [specification](https://github.com/pwfabric/pwfabric/tree/main/spec) carries three small apps in
[`roundtrip/`](https://github.com/pwfabric/pwfabric/tree/main/spec/roundtrip), each a pwpack folder in `<app>/input/`, and the
pack they stand on:

| App | What it shows |
|---|---|
| `l1-static/` | Two pages of foundation blocks, with `app/plan.json` and the appearance and navigation definitions |
| `l2-custom-block/` | One page that places the app's own block, `atoms/blocks/custom/greeting/` (`component.tsx` and `manifest.json`) |
| `l3-data/` | An entity (`app/definitions/entities.json`), sign-in (`app/definitions/auth.json`), seed records (`app/data/Product.json`) and a page bound to the data |
| `_foundation/` | The pack the three apps pin: a few blocks and one theme, cut down to what the apps place |

They exist to check that an app survives being exported, imported and
exported again unchanged: `expected.json` beside each `input/` holds the
app's content hash and the pin it must carry. `_foundation/` is cut down to a
few lines per component so the apps have a real pack to pin; it is not a
usable foundation.

## Valid and invalid documents

For every format that is data, the specification carries documents its JSON
Schema must accept and documents it must refuse, in
`examples/<schema>/valid/` and `examples/<schema>/invalid/`. They are the
quickest way to see what a receipt, a block manifest or a `pwpack.json`
looks like, and what makes one wrong. `fixtures/` adds byte-level pwpack
archives, hostile ones included, with the verdict a conforming reader must
reach. See [Specification](/specification#conformance).

## Worked examples in this documentation

| Example | Where |
|---|---|
| An exported app, unzipped and served | [Quickstart, track A](/quickstart#track-a--run-an-exported-app) |
| A first block, from manifest to page | [Quickstart, track B](/quickstart#track-b--write-a-first-block) |
| An app from scratch: create, validate, pack, build, run | [Quickstart, track C](/quickstart#track-c--build-a-pwfabric-app-from-scratch) |
| The files of a built app, one by one | [The envelope, worked example](/self-host/envelope#worked-example) |
| A pack of your own blocks | [Packs, writing your own](/packs#writing-your-own) |
| Moving an app from 4.x: `pwpack.json`, events, `repeat`, the navbar | [Upgrading to 5](/upgrading-to-5) |
| A complete block pack under Apache-2.0 | The foundation's source, [`packs/foundation`](https://github.com/pwfabric/pwfabric/tree/main/packs/foundation) in `pwfabric/pwfabric` |
| This site | Itself a PWFabric app: its source is [`pwfabric/site`](https://github.com/pwfabric/site) |
