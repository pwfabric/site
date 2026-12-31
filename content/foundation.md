---
title: Foundation
description: The foundation pack every PWFabric app stands on — what a foundation carries, the open foundation 4.5.0 (Apache-2.0) that ships with pwf, how an app pins it, and writing a foundation of your own.
updated: 2026-12-31
---

# Foundation

Every PWFabric app stands on a **foundation pack**: a pack that carries the
basic blocks, a theme and the icons an app is made of. The engine has no
blocks of its own; [`pwf create`](/cli#pwf-create) starts an app on a
foundation, and every page draws its blocks from it or from packs added later.

## What a foundation carries

A foundation is a pack like any other: a folder of atoms with a
`pwpack.json`, specified in the [pwpack format](/specification).

| Atom | What it is |
|---|---|
| Blocks | The building units of a page: layout, text, media, controls, forms, data, feedback, overlays, containers. Each has a `manifest.json` that declares its props, their defaults and JSON schemas, the events it emits, and its `knowledge`. |
| Themes | Appearance tokens with a dark variant, chosen in `app/definitions/appearance.json` or on a page. |
| Icons | The icon dictionary blocks draw their icons from. |
| Connectors | How an app reads an outside API. |

A block's `knowledge` is what a composer, a person or a model, reads to choose
it: one sentence of purpose, the situations that should reach for it, the
blocks it pairs with, and when not to use it.

## The open foundation

`@pwpack/foundation` 4.5.0 is open source under the **Apache License 2.0**.
It ships inside the PWFabric command line, `@pwfabric/cli`, as
`foundation/foundation.pwpack`, so it needs no install, and its source is
[`packs/foundation`](https://github.com/pwfabric/pwfabric/tree/main/packs/foundation) in the engine repository. It carries 57
blocks, the theme `theme-base` with its dark mode, 98 icons and the REST
connector; [Packs](/packs#foundation) lists them.

Foundation 4.1 is smaller than the foundations before it. The page frames
(`shell-*`, `layout-*`, `weave-*`), the brand icons and the blocks `money`,
`copy-button`, `otp-input` and `consent-banner` moved to PhiWebs packs,
`repeater` gave way to `repeat` on any block, `back-to-top` was removed, and
the `navbar` became a plain navigation block whose call to action is a child.
See [Upgrading to 5](/upgrading-to-5#7-foundation-41).

Foundation 4.4.0, which ships with PWFabric 5.3.0, keeps the same 57 blocks
and adds optional props an admin screen, a knowledge base or a booking flow
needs: row actions, server-side paging, filters and a kept selection on
`table`; `fieldErrors`, `disabledWhen` and `submissionRef` on `form`; a
notification region on `toast`; a dialog the page opens itself on `modal`;
HTML bodies on `accordion` and a contents list of a bound body on
`table-of-contents`; the `print`, `copy` and `share` actions on `button` and
`chip`; and `value` from page state on `textarea` and `select`, as on
`input`. A page that sets none of them draws as before. Some of them read new
words: `pwf validate` names the ones a page needs (`MESSAGES_MISSING`), and
[Upgrading to 5](/upgrading-to-5#13-from-52-to-53) lists them.

Foundation 4.4.2, which shipped with 5.3.2, was a few fixes: an avatar's
`fallbackColor` can come from data, a `fontSize` written as a number is pixels
in every heading, and a page opened at `#section` stands below a tall sticky
`navbar`. 4.4.3, which shipped with 5.4.0 and 5.5.0, is two more: a click on a positioned,
animated or transformed child of a `card` with `href` opens the card's link,
and a `heading` with `accentBar` counts a `maxWidth` in `ch` by its own
characters. 4.5.0, which ships with 5.6.0, lets the `color` of a `text` come from
data, so each row of a list can give its own.

## Using it

```bash
pwf create my-app
cd my-app
pwf dev
```

Without `--foundation`, `pwf create` stands the app on the foundation that
ships with `pwf`: no sign-in, no network. `--foundation` names another one,
as a `.pwpack` file or a pack folder (or the `PWF_FOUNDATION` environment
variable does).

`pwf create` copies the pack into the app's `.pwf/packs/` and pins it in
`pwpack.json` by content hash, so the app builds against exactly the
foundation it was written for, offline:

```json
{
  "requires": [{ "id": "@pwpack/foundation", "range": "^4.0.0" }],
  "packs": [
    {
      "id": "@pwpack/foundation",
      "version": "4.5.0",
      "hash": "sha256:1cd8f4993c66d89fba70b96bcc660d79e23116cdbd09d4c095fcf31aa60ca3cc"
    }
  ]
}
```

## A foundation of your own

The engine does not require this foundation. A foundation pack you write
yourself works the same way: start it with
[`pwf create --pack`](/cli#pwf-create---pack), add blocks with
[`pwf add block`](/cli#pwf-add-block), check it with `pwf validate` and pack
it with `pwf pack`. Then pass its `.pwpack` or its folder to
`pwf create --foundation`. Foundation's own source, under Apache-2.0, is a
place to start from. A pack you write is yours, under the licence you choose.
