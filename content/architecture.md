---
title: Architecture
description: How PWFabric turns an app written as JSON documents into a running page — the files of an app, the packages that read, build and run it, and the pwpack and pwapp forms it travels in.
updated: 2026-12-18
---

# Architecture

A PWFabric app is written as data: pages that place blocks, a plan, and
definitions, all JSON. The engine validates those documents, compiles the
blocks they place, and renders the result in a browser or on a server. It
needs no hosted service: what an app needs at runtime is in its bundle or
behind a documented protocol any host can implement.

## The files of an app

An app is a folder. Every file in it has a format in the
[specification](/specification).

| File | What it holds | Format |
|---|---|---|
| `pwpack.json` | The app's id and version, the packs it stands on (each pinned by content hash) and the order of its pages | `pwpack-format` |
| `app/surfaces/<key>.receipt.json` | One page: its block tree, the props of each block, bindings and capabilities | `receipt` |
| `app/plan.json` | What the app is for, page by page, and the words its blocks read (`messages`) | `plan` |
| `app/definitions/*.json` | Appearance, navigation, connections, entities and sign-in | `definitions` |
| `atoms/` | The app's own blocks, if it has any: a `manifest.json` and a component per block | `block-manifest` |

The blocks a page places come from **packs**. A pack is a folder of atoms —
blocks, patterns, themes, capabilities, connectors — and every app stands on a
[foundation](/foundation) pack; the open one ships with `pwf`. A block's
`manifest.json` declares its props once, as data, with their defaults and
JSON schemas, names the events it emits (`block:click`), and carries its
`knowledge`: its purpose, its use cases, what it composes with and when not to
use it.

## The packages

| Package | Its part | Licence |
|---|---|---|
| `@pwfabric/contracts` | The types and schemas every other part agrees on | Apache-2.0 |
| `@pwfabric/pack` | Reads, validates, hashes and writes pwpack folders and archives | Apache-2.0 |
| `@pwfabric/compiler` | Compiles a block or capability source into the module the runtime loads | BSL 1.1 |
| `@pwfabric/core` | Primitives the other packages build on | BSL 1.1 |
| `@pwfabric/runtime` | The renderer: blocks, bindings, capabilities, appearance | BSL 1.1 |
| `@pwfabric/runner` | Runs a pwapp — routing, navigation, sign-in — and carries the renderer it draws with (`@pwfabric/runner/embed`, `embed.js`, `static.js`) | BSL 1.1 |
| `@pwfabric/cli` | `pwf`: create, validate, build, pack and run apps from the command line | Apache-2.0 |

The core packages release together under one version; the CLI has a version
line of its own. See [Licensing](/licence) for what each licence permits.

## From source to a running page

```bash
pwf create my-app                       # the app folder, on the foundation
pwf validate                            # every finding
pwf build                               # the pwapp, in .pwf/out/
pwf pack                                # the .pwpack archive
```

1. **Create.** [`pwf create`](/cli#pwf-create) writes the folder and pins the
   foundation pack in `pwpack.json`; [`pwf add`](/cli#pwf-add) pins more packs.
   Each pack is copied into `.pwf/packs/`, so the app builds offline against
   exactly the packs it was written for; a pack whose copy no longer matches
   its pin is refused.
2. **Validate.** [`pwf validate`](/cli#pwf-validate) checks every document
   against its contract and reports each finding with a code and the path of
   the file and value it is about.
3. **Build.** [`pwf build`](/cli#pwf-build) compiles each block the app places
   into one hash-pinned bundle and writes the **pwapp**: an `index.html` shell,
   the app's declaration files in `pwpack/`, the block bundles in `blocks/`
   (each with its integrity and the build's execution decision), and the
   runner and renderer in `assets/`. A build operator can limit which packs
   run natively with `PWF_TRUSTED_PACKS`. With `--router path`, every
   page's document also holds that page's first frame as plain HTML.
4. **Run.** In the browser, the runner checks the block and engine manifests
   against the build's locks, loads only modules whose integrity it verifies,
   reads the declaration files, mounts the renderer and adds routing, navigation and visitor sign-in. The renderer
   fills in each block's prop defaults and checks their shapes before the
   block renders.

## pwpack and pwapp

An app travels in two forms.

| Form | What it is | Runs by itself |
|---|---|---|
| **pwpack** | The app's source: the folder above, or the deterministic `.pwpack` archive [`pwf pack`](/cli#pwf-pack) writes. Its content hash is computed from paths and bytes only. | No: it has no engine in it |
| **pwapp** | The built app: the source plus the compiled blocks and a copy of the runner. | Yes, on any static host, with no Node process |

The [envelope](/self-host/envelope) page lists the files of a pwapp;
[Self-hosting](/self-host) shows how a host serves one.

## What the engine leaves to others

The engine renders apps. It does not know about accounts, plans, billing,
tenants or marketplaces: those belong to platforms built on top of it.
Addresses are configuration, never constants. When an app reads or writes
records, or signs its visitors in, it does so through two documented
protocols, the [data protocol](/self-host/data) and the
[session protocol](/self-host/session), so any server that implements them
will do. A static app makes no request beyond its own files.
