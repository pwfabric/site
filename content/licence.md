---
title: Licensing
description: Apache-2.0 for the interface and tools, Business Source License 1.1 for the engine, a proprietary licence for the first-party packs — what each permits, what changes with the next engine release, and why the line falls there.
updated: 2026-12-09
---

# Licensing

PWFabric ships in two parts: an open-source interface (Apache License 2.0)
and a source-available engine (Business Source License 1.1). Which one applies
depends on which package you are using. The first-party packs an app is
built from are neither: they are proprietary (see [Packs](#packs) below).

## Apache License 2.0

- `@pwfabric/contracts`
- `@pwfabric/authoring`
- `@pwfabric/pack`
- `@pwfabric/cli`

These are the interface: the types, schemas and authoring functions that
anything interoperating with PWFabric has to agree on. An interface that is not
free to adopt is not an interface, so these carry Apache-2.0 with no additional
conditions — including the patent grant.

## Business Source License 1.1

- `@pwfabric/core`
- `@pwfabric/runtime`
- `@pwfabric/runner`
- `@pwfabric/embed`
- `@pwfabric/compiler`

The engine is source-available, not open source. You may read the source,
change it, build on it, and run what you build.

### What the Additional Use Grant permits

This section describes the grant of the versions released so far (up to
3.14.3); the next release changes it (see
[The next release](#the-next-release)).

Production use. Concretely, and stated this plainly on purpose:

- Building applications with PWFabric and running them in production.
- Hosting those applications **for your own customers**.
- Self-hosting a `pwapp` — forever, on any infrastructure.
- Modifying the engine for your own use.

If you took your app out of the service that built it and run it yourself, the
licence is on your side. That case is the reason the grant is written this
wide.

### What it does not permit

Offering PWFabric itself to third parties as a hosted or managed service that
gives them substantially the functionality of PWFabric. That is the single
reserved use, and it is reserved because hosting the engine is the business
that pays for writing it.

### Change Date

Four years after a version is first published, that version becomes available
under Apache-2.0. The exact date is written into each package's `LICENSE`
file — it does not move, and it does not depend on us.

### The next release

The next engine release (3.15.0) is planned to narrow the Additional Use
Grant: production use will be free for an individual's own non-commercial
purposes — a personal project, a hobby site, something built to learn — and
any production use by or for a business or other organisation, or for a
commercial purpose, will need a commercial licence. Reading, changing and
testing the engine stay open to everyone. The exact terms are the ones in
each package's `LICENSE` file once that version is published; until then,
nothing here has changed. A version already published keeps the licence it
was published with.

## Packs

The first-party packs, [foundation and widgets](/packs) among them, are
separate works of PhiMajor Solutions under their own proprietary licence, in
each pack's `LICENSE` file. They are not open source, not source-available
and not under the Business Source License, and they may not be
redistributed. They are available to PhiWebs subscribers and commercial
licensees. Releases up to foundation 3.7.2 and widgets 3.0.4 were published
under Apache-2.0, and copies of those stay under that licence. A pack you
write yourself is yours, under the licence you choose.

## Commercial licensing

If your use falls outside the grant — most often, you want to offer a hosted
service built on the engine — or you need the first-party packs under a
licence, that is a conversation, not a refusal. Write to
[licensing@phimajor.com](mailto:licensing@phimajor.com).

## Trademarks

"PWFabric", "PhiMajor" and the PhiMajor logo are trademarks of PhiMajor
Solutions. These licences grant rights to the code, not to the names. You may
say your product is built with PWFabric. You may not name it in a way that
suggests it *is* PWFabric, or that PhiMajor published it.

## Why the line falls here

The split follows the shape of the thing. A contract describes an agreement,
and an agreement should be free to enter — otherwise nobody can interoperate
without permission. The engine is the work, and the work is paid for by being
hosted by the people who wrote it.
