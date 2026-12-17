---
title: Patterns
description: A parameterised block tree in PWFabric 5.0 is a pattern — a JSON atom with slots that pwf page add applies to make a page. defineFactory() and @pwfabric/authoring are gone in 5.0; this page shows what replaces them.
updated: 2026-12-18
---

# Patterns

A pattern is a block tree with **slots**: a hero, a feature band, a whole
pricing section, written once and filled in each time it is used. A pack
ships each pattern as one JSON file, `atoms/patterns/<name>.json`, and
[`pwf page add --pattern`](/cli#pwf-page) applies it to make a page.

**From 4.x.** `defineFactory()` (a TypeScript builder whose `build(config)`
returned blocks with generated ids), `composeFactoryOutputs`,
`wrapInContainer` and the rest of `@pwfabric/authoring` are gone in 5.0. A
fragment you generated with a factory is a pattern now: its configuration
becomes the pattern's slots, its block tree the pattern's `snippet`, and the
generated ids an `{{ID}}` prefix. Code that has to compute a page at build
time writes the receipt JSON itself; the engine reads receipts, not
factories. See [Upgrading to 5.0](/upgrading-to-5).

## A pattern

```json
{
  "name": "call-to-action",
  "role": "band",
  "body": "any",
  "layoutOnly": true,
  "description": "A heading, a sentence and one button that asks the visitor to act.",
  "provenPattern": "The closing band of this app's own landing pages.",
  "knowledge": {
    "purpose": "Ask the visitor to take the one next step",
    "useCases": ["The end of a landing page", "A sign-up prompt after a feature list"],
    "composesWith": ["page-header"],
    "antiPatterns": ["Two competing buttons: keep one action"]
  },
  "mobileCollapse": "Already one column; the button takes the full width.",
  "placeholders": {
    "{{TITLE}}": "heading.text — e.g. Start today",
    "{{BODY}}": "text.content — one sentence",
    "{{LABEL}}": "button.label — e.g. Create an account",
    "{{HREF}}": { "description": "where the button goes, an app path such as /signup", "type": "url" }
  },
  "usesBlocks": ["section", "heading", "text", "button"],
  "snippet": {
    "id": "{{ID}}", "type": "section", "props": {},
    "children": [
      { "id": "{{ID}}-title", "type": "heading", "props": { "text": "{{TITLE}}", "level": "h2" } },
      { "id": "{{ID}}-body", "type": "text", "props": { "content": "{{BODY}}" } },
      { "id": "{{ID}}-go", "type": "button", "props": { "label": "{{LABEL}}", "href": "{{HREF}}", "variant": "primary" } }
    ]
  }
}
```

Put it in an app's (or a pack's) `atoms/patterns/call-to-action.json`, then:

```bash
pwf page add join --title "Join us" --pattern call-to-action \
  --slot TITLE="Start today" --slot BODY="It takes a minute." \
  --slot LABEL="Create an account" --slot HREF=/signup
```

`pwf page add` writes `app/surfaces/join.receipt.json` with the snippet
filled in (ids `join`, `join-title`, `join-body`, `join-go`: `--id` sets
another prefix) and adds `join` to the page order. Every slot needs a value:
a missing one is refused with `PATTERN_SLOT_MISSING`, which lists each slot
with its description, and nothing is invented. A value that reads as JSON (a
list, an object, a number, a boolean, `null`) is put in as JSON.
`--pattern <pack id>/<name>` takes a pattern of a pinned pack; a bare name
looks in the app's own `atoms/patterns/` first, then in its pinned packs.

## Members

| Member | Required | Meaning |
|---|---|---|
| `name` | yes | `[a-z0-9-]`, the file's stem |
| `role` | yes | `band` (a full-width slab rooted in a `section`), `part` (goes inside a band), `shell` or `weave` (carry a main slot the bands sit in) |
| `placeholders` | yes | Every slot: `"{{NAME}}"` → a description, or `{ description, type }` where the type carries a rule (`field`, `url`) |
| `snippet` | yes | The block tree, as receipt block nodes, before the slots are filled |
| `usesBlocks` | yes | Every block type the snippet places, no more and no less |
| `layoutOnly` | one of the two | `true`: arrangement and words only, no wiring |
| `dataSources`, `initialState`, `sessionState`, `behaviors`, `formBindings` | one of the two | The wiring the pattern moves into the page's data configuration when it is applied |
| `body`, `chrome`, `detail` | bands and shells | The body arrangement a band belongs to (`flow`, `grid`, `dense`, `split`, `any`); a shell's navigation |
| `description`, `knowledge`, `provenPattern`, `mobileCollapse` | `description` and `knowledge` | For the people and models who choose a pattern; they never change what it expands to |

`pwf validate` checks a pattern's placed blocks against their manifests as it
checks a receipt's (a prop the block does not declare is
`BLOCK_PROP_UNKNOWN`). The full format, with the rules no JSON Schema can
state, is the `pattern-format` document of the
[specification](/specification).

## Patterns that ship with packs

The foundation carries blocks, a base theme and icons, and no patterns: in
foundation 4.1 the page shells and page parts left it. A pack of your own
may carry patterns beside its blocks; the PhiWebs packs on
[phiwebs.com](https://phiwebs.com) are one source of them, and are
documented there.

Source: `packages/cli/src/commands/page.ts`, the specification's
`pattern-format.md`.

## See also

- [Writing a block](/authoring/define-block): the units a pattern places
- [Capabilities](/authoring/define-capability): functions an app calls in an expression or an action
