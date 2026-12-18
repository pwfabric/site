---
title: Developer FAQ
description: Frequently asked technical questions about PWFabric.
updated: 2026-12-18
---

# Developer FAQ

Technical FAQ for developers integrating with PWFabric.

## Getting started

### What is PWFabric?

PWFabric is an engine for building apps out of declarative surfaces. It
provides the packages that render a surface, run an app built from surfaces,
and read and write the files those apps are made of.

### Do I need coding experience to use PWFabric?

PWFabric is designed for developers. An app is JSON; writing a block of your
own takes TypeScript/JavaScript. Visual editors can be built on top of it —
a surface is plain JSON — but none is part of the engine.

### How do I get started?

Install the current stable command line, 4.4.0, with
`npm install -g @pwfabric/cli` (it comes from the npm public registry and
needs no token). This site describes 5.0, which is in preview; until it is
released, [Upgrading to 5](/upgrading-to-5) says what it changes. Then follow
the [Quickstart](/quickstart): it runs a built app, writes a first block or
creates an app from scratch. The packages are ES modules only.

### Can I use PWFabric with my existing stack?

PWFabric's renderer is written for React 19 (it also accepts React 18), and
anything that can render React can render PWFabric surfaces. From 5.0 a
block need not be a React component: it may export `mount` (and `html` for
its first frame) and draw itself with any library, or none; `lit-html` is
served as a shared module to the blocks that import it. Framework adapters
for Vue or Svelte hosts are not part of the supported surface today.

## Technical questions

### What is a Surface?

A Surface is a composable digital interface built from blocks. Surfaces
can be pages, dashboards, forms, or any other UI layout. They are
defined declaratively and rendered by the PWFabric runtime.

### What are Blocks?

Blocks are the building units of surfaces. Each block type (heading,
text, button, container, image, etc.) encapsulates UI and behavior.
Blocks can be nested, configured, and composed to create complex
interfaces.

### How does an app talk to a server?

Through two documented protocols, and only if it needs to: the
[data protocol](/self-host/data) for records and the
[session protocol](/self-host/session) for visitor sign-in. A static app makes
no request at all. Every address comes from the app's own files, so any server
that implements the protocols will do.

### Can I create custom blocks?

Yes. A block is a folder: a `manifest.json` that declares its props (as data,
with JSON schemas and defaults), the events it emits and its knowledge, and a
`component.tsx` beside it. `pwf add block <category>/<type>` writes both. See
[Writing a block](/authoring/define-block). (`defineBlock()` from
`@pwfabric/authoring` is gone in 5.0.)

### Is PWFabric open source?

Partly. The interface (`@pwfabric/contracts`), the tooling
(`@pwfabric/pack`, `@pwfabric/cli`) and the foundation pack
(`@pwpack/foundation`) are open source under Apache-2.0. The engine packages (`@pwfabric/core`,
`@pwfabric/runtime`, `@pwfabric/runner` (with `@pwfabric/runner/embed`),
`@pwfabric/compiler`) are source-available under the Business Source License
1.1, which is not an open-source licence. Anyone may read, change, build with
and test the engine. From 3.15.0 on, production use is permitted to an
individual for their own non-commercial purposes (a hobby site, a learning
project, a portfolio that sells nothing); production use by or for a business
or other organisation, for a client or employer, or for a commercial purpose
needs a commercial licence from PhiMajor Solutions
([licensing@phimajor.com](mailto:licensing@phimajor.com)). Releases up to
3.14.3 keep the broader grant they were published with. Each version becomes
Apache-2.0 on its Change Date, 2030-12-09 for 3.15.0. See
[Licensing](/licence) and [Self-hosting](/self-host).

The foundation pack, 4.1.0, ships inside `@pwfabric/cli` 5.0. Packs sold by
[PhiWebs](https://phiwebs.com) in its Market are proprietary products, not
part of PWFabric; see [Packs](/packs#phiwebs-packs).

## Integration & deployment

### Can I self-host a PWFabric app?

Yes. `pwf build` writes a folder that runs on any static host, with no Node
process; an app that has data or sign-in also needs a server that speaks the
documented protocols. See [Self-hosting](/self-host). A built app carries the
engine, so running it in production is production use of the engine under
its licence. See [Licensing](/licence).

### Can I use my own AI tool?

Yes. `pwf mcp` is a local MCP server that works in any MCP client, with the
model that client runs; it needs no account. See
[AI development](/ai).

### Can visitors sign in with my own identity provider?

Yes. An app either names an external OAuth 2.1 / OIDC issuer (the runner
does the PKCE flow itself) or points at a session server you run. See
[Visitor sign-in](/self-host/session).

### Can I use my own database?

Yes. The engine has no database of its own. An app reads and writes records
through the [data protocol](/self-host/data), so whatever server implements it
decides where the records live.

## Still have questions?

- Source: [`pwfabric/pwfabric` on GitHub](https://github.com/pwfabric/pwfabric)
- Questions and bugs: [GitHub issues](https://github.com/pwfabric/pwfabric/issues)
- Security disclosure: [`security@phimajor.com`](mailto:security@phimajor.com)
