---
title: Documentation
description: Every documentation page in one list — getting started, the command line, packs, authoring blocks, self-hosting a built app, the reference, and the upgrade guides.
updated: 2026-12-17
---

# Documentation

Every documentation page of this site, by what you are doing. The pages
document the released `@pwfabric/*` packages on the npm public registry.

## Getting started

| Page | What it covers |
|---|---|
| [Quickstart](/quickstart) | Run an exported app, write a first block, or build an app from scratch with `pwf` |
| [Architecture](/architecture) | The files of an app, the packages, and how an app goes from source to a running page |
| [Foundation](/foundation) | The foundation pack every app stands on, and where it comes from |

## Command line

| Page | What it covers |
|---|---|
| [CLI](/cli) | Every `pwf` command and option, including `pwf mcp`, the MCP server for AI coding tools |

## Packs

| Page | What it covers |
|---|---|
| [Packs](/packs) | The first-party packs, foundation and widgets: what each carries, where to get it, how an app uses it, and writing a pack of your own |

## Authoring blocks

| Page | What it covers |
|---|---|
| [Overview](/authoring) | Writing your own blocks, factories and capabilities, and how a block reaches a page |
| [`defineBlock()`](/authoring/define-block) | A custom block: its type, its props declared in the manifest, and its component |
| [`defineFactory()`](/authoring/define-factory) | Generating a block tree from typed configuration |
| [`defineCapability()`](/authoring/define-capability) | A capability: its id, its typed input and output contract, and its executor |

`@pwfabric/authoring` is frozen (last published 4.3.0) and removed in 5.0; a
block now declares its props in its `manifest.json`. See
[Upgrading to 4](/upgrading-to-4).

## Self-hosting

| Page | What it covers |
|---|---|
| [Overview](/self-host) | Running a built app on your own static host, and what a server must speak when the app needs data or sign-in |
| [The envelope](/self-host/envelope) | The files a built app is made of, and how the runner reads them |
| [Data and receipts](/self-host/data) | The endpoints an app calls for its records, and the request and response shapes |
| [Visitor sign-in](/self-host/session) | The session protocol: the PKCE flow, the endpoints, refresh and sign-out |

## Reference

| Page | What it covers |
|---|---|
| [Specification](/specification) | The file formats and wire protocols, independently of any implementation |
| [Licensing](/licence) | What the Apache-2.0, Business Source License 1.1 and pack licences each permit |
| [Changelog](/changelog) | The released versions, and where their notes are |
| [FAQ](/faq) | Frequently asked technical questions |

## Upgrade guides

| Page | From → to |
|---|---|
| [Upgrading to 4](/upgrading-to-4) | 3.x → 4.0, 4.1 and on to 4.4 |
| [Upgrading to 3.5](/upgrading-to-3-5) | earlier 3.x → 3.5 |
| [Upgrading to 3.0](/upgrading-to-3) | 2.x → 3.0 |
