---
title: Foundation
description: The foundation pack every PWFabric app stands on — what a foundation carries, where the first-party foundation comes from, how an app pins it, and writing a foundation of your own.
updated: 2026-12-17
---

# Foundation

Every PWFabric app stands on a **foundation pack**: a pack that carries the
basic blocks, page shells and themes an app is made of. The engine has no
blocks of its own; [`pwf create`](/cli#pwf-create) starts an app on a
foundation, and every page draws its blocks from it or from packs added later.

## What a foundation carries

A foundation is a pack like any other: a folder of atoms with a
`pwpack.json`, specified in the [pwpack format](/specification).

| Atom | What it is |
|---|---|
| Blocks | The building units of a page: layout, text, controls, forms, data, containers, feedback, overlays. Each has a `manifest.json` that declares its props, their defaults and JSON schemas, and its `knowledge`. |
| Patterns | Ready block trees with slots: page shells and page parts. |
| Themes | Appearance tokens with a dark variant, chosen in `app/definitions/appearance.json` or on a page. |
| Capabilities | An id, a typed input and output contract, and an executor. The first-party foundation's cover entities, persistence, navigation and interaction. |
| Connectors | How an app reads an outside API. |

A block's `knowledge` is what a composer, a person or a model, reads to choose
it: one sentence of purpose, the situations that should reach for it, the
blocks it pairs with, and when not to use it.

## The first-party foundation

`@pwpack/foundation` is the first-party foundation of PhiMajor Solutions. Its
blocks, patterns and themes are listed on [Packs](/packs), beside `widgets`,
the pack of occasional blocks.

It is **proprietary**: not open source, not part of the engine, and not under
the engine's community grant. Its licence is in its own `LICENSE` file and
does not allow redistributing it. It is available to PhiWebs subscribers and
commercial licensees: from their PhiWebs workspace after
[`pwf login`](/cli#pwf-login), or as a `.pwpack` file delivered to them.
Releases up to foundation 3.7.2 were published under Apache-2.0; copies of
those stay under that licence. See [Licensing](/licence#packs).

## Using it

```bash
pwf login                                          # once
pwf create my-app --foundation @pwpack/foundation
cd my-app
pwf dev
```

`--foundation` takes the pack id, a `.pwpack` file or a pack folder. Without
it, `pwf create` downloads `@pwpack/foundation` when you are signed in, and
otherwise takes the highest version in the packs folder of `pwf`'s config
folder:

| System | Folder |
|---|---|
| Windows | `%APPDATA%\pwfabric\packs` |
| macOS, Linux | `$XDG_CONFIG_HOME/pwfabric/packs`, or `~/.config/pwfabric/packs` |

`pwf create` copies the pack into the app's `.pwf/packs/` and pins it in
`pwpack.json` by content hash, so the app builds against exactly the
foundation it was written for, offline.

## A foundation of your own

The engine does not require the first-party foundation. A foundation pack you
write yourself works the same way: start it with
[`pwf create --pack`](/cli#pwf-create---pack), add blocks with
[`pwf add block`](/cli#pwf-add-block), check it with `pwf validate` and pack
it with `pwf pack`. Then pass its `.pwpack` or its folder to
`pwf create --foundation`. A pack you write is yours, under the licence you
choose.
