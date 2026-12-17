---
title: Documentation
description: Every documentation page in one list — getting started, the command line, packs, authoring blocks, self-hosting a built app, the reference, and the upgrade guides.
updated: 2026-12-18
---

# Documentation

Every documentation page of this site, by what you are doing. The pages
document PWFabric 5.0, a prerelease (`5.0.0-next.0`); the latest stable
release of the `@pwfabric/*` packages on the npm public registry is 4.4.0.

## Getting started

| Page | What it covers |
|---|---|
| [Quickstart](/quickstart) | Run an exported app, write a first block, or build an app from scratch with `pwf` |
| [Architecture](/architecture) | The files of an app, the packages, and how an app goes from source to a running page |
| [Foundation](/foundation) | The open foundation pack every app stands on, which ships with `pwf` |

## Command line

| Page | What it covers |
|---|---|
| [CLI](/cli) | Every `pwf` command and option, including `pwf mcp`, the MCP server for AI coding tools |

## Packs

| Page | What it covers |
|---|---|
| [Packs](/packs) | The foundation pack: what it carries and how an app pins it; the PhiWebs packs; writing a pack of your own |

## Authoring blocks

| Page | What it covers |
|---|---|
| [Overview](/authoring) | Writing your own blocks, patterns and capabilities, and how a block reaches a page |
| [Writing a block](/authoring/define-block) | A block: its manifest (props, events, knowledge) and its component, React or `mount` |
| [Patterns](/authoring/define-factory) | A ready block tree with slots, applied to a new page with `pwf page add --pattern` |
| [Capabilities](/authoring/define-capability) | A callable capability: its namespace, the helpers an expression calls and the actions a page runs |

`@pwfabric/authoring` (`defineBlock`, `defineFactory`) is removed in 5.0; a
block declares its props in its `manifest.json`. See
[Upgrading to 5](/upgrading-to-5).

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
| [Licensing](/licence) | What the Apache-2.0 and Business Source License 1.1 licences each permit, and where packs stand |
| [Changelog](/changelog) | The released versions, and where their notes are |
| [FAQ](/faq) | Frequently asked technical questions |

## Upgrade guides

| Page | From → to |
|---|---|
| [Upgrading to 5](/upgrading-to-5) | 4.x → 5.0: identity, pins and trust, events, `repeat`, the open foundation 4.1 and its navbar |
| [Upgrading to 4](/upgrading-to-4) | 3.x → 4.0, 4.1 and on to 4.4 |
| [Upgrading to 3.5](/upgrading-to-3-5) | earlier 3.x → 3.5 |
| [Upgrading to 3.0](/upgrading-to-3) | 2.x → 3.0 |
