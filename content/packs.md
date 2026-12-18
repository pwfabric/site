---
title: Packs
description: The packs a PWFabric app is built from — the open foundation pack (Apache-2.0) that ships with pwf, what it carries and how an app pins it, the PhiWebs packs of the PhiWebs Market, and writing a pack of your own.
updated: 2026-12-18
---

# Packs

An app does not bring its blocks with it: it stands on **packs**. A pack is a
pwpack of atoms — blocks, patterns, themes, capabilities, connectors — that an
app pins by content hash and draws its pages from. Every app stands on a
foundation pack, and the open one is this:

| Pack | Id | Version | Stands on | Licence |
|---|---|---|---|---|
| foundation | `@pwpack/foundation` | 4.1.0 | — | Apache-2.0 |

Foundation 4.1.0 is open source under the Apache License 2.0 and ships inside
the PWFabric 5.0 command line (`@pwfabric/cli`, as
`foundation/foundation.pwpack`): there is nothing to install and nothing to
sign in to. Its source is [`packs/foundation`](https://github.com/pwfabric/pwfabric/tree/next-major/packs/foundation) in the engine
repository, on the `next-major` branch, where 5.0 lives until it is merged.
For a copy of the archive outside `pwf`, see the engine's
[GitHub Releases](https://github.com/pwfabric/pwfabric/releases)
(`foundation-4.1.0.pwpack`). 5.0 is in preview; see
[Upgrading to 5](/upgrading-to-5).

A pack you write yourself is yours, under the licence you choose.

## foundation

The smallest general-purpose block library an app of any kind can be built
from. A block that belongs to one line of business, a page pattern (hero,
pricing, footer…) or a ready solution is not foundation's. What the engine
already does is not a block either: repeating items (`repeat` on any block),
conditions (`visibleWhen`), binding, state, events and behaviours, routing,
sign-in and languages.

- **57 blocks**:
  - layout: container, grid, section, spacer, split-view, navbar, app-rail,
    bottom-bar, sidebar, table-of-contents;
  - text: heading, text, prose, alert, code;
  - media: image, video, audio;
  - controls: button, link, icon, badge, avatar, chip, breadcrumb, divider,
    dropdown, pagination, theme-toggle, language-switch;
  - forms: form, field, input, textarea, select, checkbox, radio, toggle,
    slider, date-input, number-stepper, file-dropzone, segmented-control;
  - data: table, list, definition-list, progress (a bar or a ring), skeleton;
  - feedback: toast, spinner;
  - overlays: modal, drawer, popover, tooltip;
  - containers: card, accordion, tabs.
- **One theme**, `theme-base`, with its own dark mode: white ground, grey
  text and borders, one blue, system sans. Wear it to judge a layout, or
  extend it (`"extends": "theme-base"`) to start a theme of your own.
- **The icon dictionary** (98 icons, drawn by Lucide and Feather) and the
  **REST connector**.

Foundation carries no page patterns and no brand icons. An app that needs a
brand mark (GitHub, LinkedIn…) draws it as its own icon file,
`app/icons/<name>.svg`.

## Using it

```bash
pwf create my-app
cd my-app
pwf dev
```

[`pwf create`](/cli#pwf-create) stands the app on the foundation that ships
with `pwf`, copies it into the app's `.pwf/packs/` and pins it in
`pwpack.json` by content hash, so the app builds against exactly the pack it
was written for, offline. A newer foundation comes with a newer
`@pwfabric/cli`: [`pwf add`](/cli#pwf-add) re-pins the app on the
`foundation/foundation.pwpack` inside it. A page names a theme in
`app/definitions/appearance.json` (`{ "use": "theme-base" }`) or on its own
receipt.

When a pinned pack's cache no longer matches its pin, the build refuses it
(`PACK_PIN_MISMATCH`); a build operator can narrow which packs run at all
with `PWF_TRUSTED_PACKS`. See [Upgrading to 5](/upgrading-to-5#3-pins-and-trust).

## PhiWebs packs

[PhiWebs](https://phiwebs.com), the platform PWFabric was built for, sells
packs of its own in the PhiWebs Market, under `@pwpack/phiwebs/…`: widgets,
themes, patterns, events and shop, among others. They are proprietary
products, not open source and not part of PWFabric, and this site does not
document them: see phiwebs.com. A PhiWebs customer installs one with
[`pwf login`](/cli#pwf-login) and [`pwf add`](/cli#pwf-add) by its pack id.
Nothing on this site, and nothing in the engine, needs them.

## Writing your own

A pack of your own stands on foundation like any app does. Name the
foundation archive inside `@pwfabric/cli` (here, a local install):

```bash
pwf create --pack my-blocks --requires node_modules/@pwfabric/cli/foundation/foundation.pwpack
cd my-blocks
pwf add block data/pricing-card
pwf validate
pwf pack
```

[`pwf create --pack`](/cli#pwf-create---pack) writes the empty pack
(`"formatVersion": "1.3"`, `"runtime": "5"`),
[`pwf add block`](/cli#pwf-add-block) a block's manifest and component, and
[Writing a block](/authoring/define-block) is the reference for both.
`pwf pack --out <folder>` writes the archive into that folder as
`<name>-<version>.pwpack`. The pack format is in the
[specification](/specification).
