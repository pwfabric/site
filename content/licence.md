---
title: Licensing
description: Apache-2.0 for the interface and tools, Business Source License 1.1 for the engine with a community grant for an individual's own non-commercial use, a proprietary licence for the first-party packs — what each permits, what stays under the old terms, and why the line falls there.
updated: 2026-12-14
---

# Licensing

PWFabric ships in two parts: an open-source interface (Apache License 2.0)
and a source-available engine (Business Source License 1.1). Which one applies
depends on which package you are using. The first-party packs an app is
built from are neither: they are proprietary (see [Packs](#packs) below).

This page explains the terms of release 3.15.0 and every later release. Where
it and a package's `LICENSE` file differ, the `LICENSE` governs.

## Apache License 2.0

- `@pwfabric/contracts`
- `@pwfabric/authoring` (frozen, last published 4.3.0)
- `@pwfabric/pack`
- `@pwfabric/cli`

These are the interface and the tools: the types, schemas and authoring
functions that anything interoperating with PWFabric has to agree on, and the
command line. An interface that is not free to adopt is not an interface, so
these carry Apache-2.0 with no additional conditions — including the patent
grant.

The Apache License covers the code of these four packages only.
`@pwfabric/authoring` and `@pwfabric/cli` need engine packages to work, and
installing them installs those under their own licence. An app that
`pwf build` writes contains the runner, so the Business Source License decides
whether you may run that app in production.

## Business Source License 1.1

- `@pwfabric/core`
- `@pwfabric/runtime`
- `@pwfabric/runner` (it carries `@pwfabric/runner/embed`)
- `@pwfabric/embed` (a deprecated shim of the runner's embed)
- `@pwfabric/compiler`

The engine is source-available, not open source. Anyone — a business
included — may read it, change it, redistribute it, build apps with it, and
use it outside production: to evaluate it, develop against it or test with
it. An agency or a freelancer may build an app for a client and hand it over;
the licence limits only who may run an app in production.

### The community grant

The Additional Use Grant permits production use **by an individual, when that
use is non-commercial**. The `LICENSE` defines the words:

- An *individual* is a natural person acting for themselves: not for, on
  behalf of or at the direction of an organisation, an employer or a client.
- An *organisation* is any company, partnership, sole proprietorship or other
  business, and any association, foundation, school, university, public body
  or other legal entity or institution, whether or not it seeks profit.
- *Non-commercial* means not carried out in the course of a trade, business or
  profession and not intended for or directed towards commercial advantage or
  monetary compensation.

| Production use | Under the grant? |
|---|---|
| Your own hobby site, learning project or family site | Yes |
| Your own student project | Yes |
| Your own portfolio or résumé site, through which nothing is sold and no orders are taken | Yes |
| A personal project with a voluntary donation button that only covers its running costs | Yes |
| A personal site that earns advertising or affiliate revenue | No: commercial licence |
| Your own shop, or a site for your own trade or profession (a sole proprietorship included) | No: commercial licence |
| An app a freelancer or an agency built, once the client runs it | No: commercial licence (building and handing it over need none) |
| An internal tool an employee built for their employer | No: commercial licence |
| A site for an association, foundation, school, university or public body, also when a volunteer built it | No: commercial licence |

**Who makes production use.** The person who operates an app built with the
engine. A visitor who only opens the app does not, and neither does a
provider who only stores or transmits the app's files for its operator (a
static host, a CDN).

**What counts as using the engine.** A built `pwapp` carries the runner,
which `pwf build` copies into it, so serving an app to its real users is
production use of the engine, whichever tool built it. Running `pwf dev`,
`pwf build` and `pwf run` to develop, evaluate or test an app is not.

### What the grant does not permit

Offering PWFabric itself to third parties as a hosted or managed service that
gives them substantially the functionality of PWFabric.

### Commercial licence

Every production use outside the community grant needs a commercial licence:
a separate licence from the Licensor, PhiMajor Solutions. It may be included
in a subscription to a Licensor service. Write to
[licensing@phimajor.com](mailto:licensing@phimajor.com).

### The licence notice in a built app

`pwf build` writes the notice the Business Source License asks for: the
engine files of a built app (`assets/runner.*.js`, `assets/embed.*.js`) begin
with a comment that names PWFabric, its licence and the Licensor, and the
app's `LICENSES/` folder holds the licence texts of the engine packages in
it, the notices of the third-party code they carry, and the `LICENSE` and
`NOTICE` of each pack the app uses. Keep both when you publish the app.

The packages carry no licence key and run no licence check. That describes
the software; it is not a waiver of the terms.

### Change Date

Each version becomes available under Apache-2.0 on its Change Date, which is
written into each package's `LICENSE` file: 2030-12-09 for 3.15.0. The date
does not move.

### Releases up to 3.14.3

A version already published keeps the licence it was published with.
Releases up to and including 3.14.3 stay under the Business Source License
1.1 with the broader grant written in their own `LICENSE` files: production
use, including hosting the apps you build for your own customers and
self-hosting a `pwapp`, with only the hosted-service use reserved. The new
terms apply from 3.15.0 on.

## What you build is yours

Pages, plans, messages, content, images and data you write are yours, under
whatever terms you choose, and so are the blocks and packs you write
yourself. Placing a block in your app, or writing a block against
`@pwfabric/authoring`, does not make your work part of the engine. A built
app also contains the runner and the renderer (and the compiled blocks of the
packs it uses); those parts stay the work of their licensor, and their
production use is what the licence governs.

## Packs

The first-party packs, [foundation and widgets](/packs) among them, are
separate works of PhiMajor Solutions under their own proprietary licence, in
each pack's `LICENSE` file. They are not open source, not source-available
and not under the Business Source License, and they may not be
redistributed. They are available only to PhiWebs subscribers and commercial
licensees: from their PhiWebs workspace after `pwf login`, or as a `.pwpack`
delivered to them. The community grant covers the engine, not these packs: an
individual who uses the engine under the grant writes their own packs or uses
packs of others. Releases up to foundation 3.7.2 and widgets 3.0.4 were
published under Apache-2.0, and copies of those stay under that licence. A
pack you write yourself is yours, under the licence you choose.

## Trademarks

"PWFabric", "PhiMajor" and the PhiMajor logo are trademarks of PhiMajor
Solutions. These licences grant rights to the code, not to the names. You may
say your product is built with PWFabric. You may not name it in a way that
suggests it *is* PWFabric, or that PhiMajor published it.

## Why the line falls here

The split follows the shape of the thing. A contract describes an agreement,
and an agreement should be free to enter — otherwise nobody can interoperate
without permission. The engine is the work: its source stays public so that
an app never rests on code its owner cannot read, it is free for an
individual's own non-commercial use, and it is paid for by the commercial
licences of those who use it commercially.
