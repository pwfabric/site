---
title: Authoring
description: Writing your own blocks, patterns and capabilities for PWFabric 5.0 — the files each one is, how pwf checks and packs them, and how a block you wrote reaches a page.
updated: 2026-12-18
---

# Authoring

What you author for PWFabric is files in a pack (or in an app), not calls to
a library. In 5.0 (in preview) there are three kinds:

| You write | Files | Page |
|---|---|---|
| A **block**: a unit a page places | `atoms/blocks/<category>/<name>/manifest.json` and `component.tsx` | [Writing a block](/authoring/define-block) |
| A **pattern**: a block tree with slots, applied to make a page | `atoms/patterns/<name>.json` | [Patterns](/authoring/define-factory) |
| A **capability**: functions an app calls, with no view of its own | `atoms/capabilities/<name>/manifest.json` and `handler.ts` | [Capabilities](/authoring/define-capability) |

The command line writes the skeletons and checks the result, with no account
and no network:

```bash
pwf create --pack my-blocks --requires foundation.pwpack
cd my-blocks
pwf add block data/pricing-card       # a block's manifest and component
pwf validate                          # 0 errors expected
pwf pack                              # the .pwpack archive, with its content hash
```

[`pwf create --pack`](/cli#pwf-create---pack) writes an empty pack;
`--requires` names a pack it stands on. The foundation is shipped with pwf:
the `@pwfabric/cli` package carries it as `foundation/foundation.pwpack`.

**What 5.0 removed.** Up to 4.x a block module was written against
`@pwfabric/authoring` (`defineBlock`, `defineFactory`, a custom block
registry and validators), and the renderer seeded it as the global
`__pwfabric_sdk`. 5.0 removes the package and the global: a block declares its
props in its `manifest.json` and its component is a plain default export,
which the compiler names `Component`. What replaces each part is on
[Upgrading to 5.0](/upgrading-to-5) and on the pages above.

## How a block reaches a page

A page never imports your module. It reaches your block through two files
that travel with the app, and both of their shapes are defined in the open
engine.

**1. Source.** In a pwpack source tree a block is one folder:
`atoms/blocks/<category>/<name>/component.tsx` with a `manifest.json` beside
it. An already-compiled block may ship as
`atoms/blocks/<category>/<name>/bundle.mjs` instead of the `.tsx`. The
manifest is an `AtomFileManifest`: `id` (`<category>.<name>`), `kind:
"block"`, `version`, `name`, `state` (`stable` · `beta` · `alpha` ·
`deprecated` · `experimental`), and optional `category`, `description`,
`tags`, a `knowledge` entry and `definition`, the block's own metadata:
`props`, `defaultProps`, `canHaveChildren`, and optional `events`,
`messages`, `allowedParents`, `icon`, `traits`, `allowedChildTraits`,
`origins` and `tokens`. `definition.props` is the only definition of what the
block takes: each prop's name, default, shape (`jsonSchema`), `bindable` and
`copy` (see [Writing a block](/authoring/define-block#props)).
`definition.events` lists the events it emits, each `<namespace>:<name>`.

**2. Bundle.** `pwf build` compiles the source into one ES module per block
type. The module exports `Component` (a React component; the compiler gives a
default export that name) or, for a framework-neutral block, `mount` (with
`html` and `sizing` beside it), and `definition`. A prebuilt `bundle.mjs`
must export one of the two: 5.0 no longer accepts a `default`, `component` or
`render` export in a compiled module. A fixed list of imports stays external
and is resolved by the page's import map: `react`, `react/jsx-runtime`,
`react-dom`, `@pwfabric/runtime` (and its `/data`, `/capability` and
`/adapters` subpaths), `@pwfabric/contracts`, `@pwfabric/core`, and
`lit-html` with the directives `class-map`, `style-map`, `repeat`,
`if-defined`, `live` and `ref` (one shared module, served only when a block
imports it). Anything else a block imports is bundled into it, except `zod`:
a block that imports it is refused (`ZOD_IMPORT`). A relative import of a
file that is neither shared code under `atoms/lib/` nor a `_shared-*` file is
refused too (`NOT_A_COMPANION`). The list is `BLOCK_HOST_IMPORTS` in
`packages/core/src/blocks/host-imports.ts`.

**3. Manifest.** The app's `blocks/manifest.json` is a list of
`DynamicBlockDescriptor` entries: `blockType`, `moduleUrl`, `integrity`
(SHA-256 of the bundle bytes), `execution` (the build's trust decision),
`publisher`, `publisherVerified`, and a `definition` (`name`, optional
`props`, `icon`, `category`, `defaultProps`, `canHaveChildren`,
`propertySchema`). `props` is the manifest's `definition.props` without the
parts written for people (`type`, `description`, `copy`, and prose inside the
shapes); the renderer applies it before the block renders. Before evaluating
a bundle the loader fetches it, hashes it and compares; a missing or
mismatching hash is a hard failure, not a warning.

`@pwfabric/compiler` turns a source tree into the bundle and manifest
(`pwf build` runs it for you; see the [CLI](/cli#pwf-build)). What the
finished files look like inside a built app, and how the runner reads them,
is in [The envelope](/self-host/envelope#atoms-how-blocks-reach-the-page).

Source: `packages/contracts/src/fabric/atom.ts`
(`ATOM_KIND_META.block.pathConvention`, `AtomFileManifest`,
`AtomBlockDefinitionMetadata`),
`packages/contracts/src/fabric/dynamic-artifact.ts`
(`DynamicBlockDescriptor`, `DynamicBlockDefinition`),
`packages/contracts/src/fabric/block-module.ts` (`BlockMount`),
`packages/runtime/src/render/dynamic-block-loader.ts` (the export lookup).

## Rendering a block locally

The quickest way to see a block render is an app it is placed in:
`pwf dev` builds the app, serves it, reloads on every change, and prints a
prop that does not fit its declaration. A pack has no pages of its own: add
it to an app with [`pwf add`](/cli#pwf-add) (its folder or its `.pwpack`) and
place the block in a receipt by its type.

A React host that draws pages itself uses the renderer of
`@pwfabric/runtime` (`BlockSurfaceRenderer`) with the descriptors of
`blocks/manifest.json`: see
[a block the app gives the renderer](/authoring/define-block#a-block-the-app-gives-the-renderer).
Code without React imports `@pwfabric/runtime/headless`: the state store,
data sources, expressions and `executeSurfaceAction`.
