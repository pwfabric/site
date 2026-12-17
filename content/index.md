---
title: PWFabric
description: The engine that renders an app — blocks, bindings, capabilities, appearance. Public source, an open-source interface, and yours to run.
updated: 2026-12-18
---

# PWFabric

PWFabric turns a declarative surface — blocks, bindings, capabilities,
appearance — into a live page, in a browser or on a server. It needs no hosted
service: what an app needs at runtime is in its bundle or behind a documented
protocol any host can implement.

An app built on PWFabric travels. Its source moves as a `pwpack`, its runnable
form as a `pwapp`, and either can be served from any static host. That
portability is why the engine's source is public: a promise that your app is
yours cannot rest on an engine you are not allowed to read. Public source is
not open source for every package; see [Licensing](/licence).

```bash
pwf create my-app   # stands on the open foundation pack that ships with pwf
cd my-app
pwf dev             # serves the app and reloads on every change
pwf build           # writes the static app to .pwf/out/
```

`pwf` is the PWFabric command line: `npm install -g @pwfabric/cli`. The
`@pwfabric/*` packages are released on the npm public registry and need no
token; the [quick start](/quickstart) shows the setup. This site describes
**PWFabric 5.0**, a prerelease (`5.0.0-next.0`); the latest stable release on
npm is 4.4.0. Coming from 4.x? See [Upgrading to 5](/upgrading-to-5).

## The packages

| Package | What it is | Licence |
|---|---|---|
| `@pwfabric/contracts` | The types and schemas everything agrees on | Apache-2.0 |
| `@pwfabric/pack` | Reads, validates, hashes and writes pwpacks | Apache-2.0 |
| `@pwfabric/cli` | `pwf` — create, validate, pack, build and run apps | Apache-2.0 |
| `@pwfabric/core` | Primitives the rest is built from | BSL 1.1 |
| `@pwfabric/runtime` | The renderer | BSL 1.1 |
| `@pwfabric/runner` | Runs a `pwapp` — routing, navigation, sign-in; `@pwfabric/runner/embed` puts one surface inside a page you already have | BSL 1.1 |
| `@pwfabric/compiler` | Compiles block and capability source into the modules the runtime loads | BSL 1.1 |

Seven packages carry the engine: `contracts`, `core`, `runtime`, `runner`,
`compiler` and `pack` release together under one version, and `cli` has a
version line of its own. 5.0 removes two older packages: `@pwfabric/embed`
(its code is `@pwfabric/runner/embed`, and `embed.js`, `static.js` live in
the runner) and `@pwfabric/authoring` (`defineBlock`, `defineFactory`; a
block declares its props in `manifest.json`). The foundation pack,
`@pwpack/foundation` 4.1.0, is open source (Apache-2.0) and ships inside
`@pwfabric/cli`. See [Upgrading to 5](/upgrading-to-5).

Source: [github.com/pwfabric/pwfabric](https://github.com/pwfabric/pwfabric).

## Where to start

| You want to… | Go to |
|---|---|
| See how the pieces fit together | [Architecture](/architecture) |
| Run a built app on any static host | [Quickstart, track A](/quickstart#track-a--run-an-exported-app) |
| Write your own block | [Writing a block](/authoring/define-block) |
| Build an app of your own from scratch | [Quickstart, track C](/quickstart#track-c--build-a-pwfabric-app-from-scratch) |
| Know what an app stands on | [Foundation](/foundation) |
| Find a documentation page | [Documentation](/docs) |
| Run a built app on your own host | [Self-hosting](/self-host) |
| Look up a `pwf` command | [CLI](/cli) |
| Read the formats themselves | [Specification](/specification) |
| Read complete example apps | [Examples](/examples) |
| Connect an app to a host, an API or a sign-in | [Integrations](/integrations) |
| Build apps with an AI coding tool | [AI development](/ai) |
| See what each release changed | [Changelog](/changelog) |
| Report a bug or send a change | [Contributing](/contributing) |
| Understand what you may do with the code | [Licensing](/licence) |

## Two licences, on purpose

The interface and the tools are open source under Apache-2.0: an interface
that is not free to adopt is not an interface. The engine is source-available
under the Business Source License 1.1 — anyone may read it, change it, build
with it and test with it. From 3.15.0 on, its community grant permits
production use by an individual for their own non-commercial purposes; any
other production use needs a commercial licence, and offering PWFabric itself
as a hosted service is not permitted under the grant. Releases up to 3.14.3
keep the broader grant they were published with. Each release becomes
Apache-2.0 on its Change Date (2030-12-09 for 3.15.0). The foundation pack is
Apache-2.0; packs sold by PhiWebs are its own proprietary products.

[Read the licensing model →](/licence)
