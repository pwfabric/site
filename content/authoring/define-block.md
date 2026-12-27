---
title: Writing a block
description: Write a block for PWFabric 5.0 — its manifest (props declared once as data, the events it emits, its knowledge) and its component, as a React default export or a framework-neutral mount module; check it with pwf validate. defineBlock() and @pwfabric/authoring are gone in 5.0.
updated: 2026-12-24
---

# Writing a block

A block is two files in a pack (or an app) folder:

```text
atoms/blocks/<category>/<name>/manifest.json   what the block is: its props, events, knowledge
atoms/blocks/<category>/<name>/component.tsx   how it is drawn
```

The manifest declares the block's props once, as data: each prop's name,
default and shape. There is no schema in the component and no validation
library: the runtime reads the declarations itself, and a block that imports
`zod` is refused (see [Moving from a zod schema](#moving-from-a-zod-schema)).
The component is a React component exported as the module's default, or a
framework-neutral `mount` function ([below](#a-block-without-react-mount)).

**From 4.x.** `defineBlock()`, `validateBlockDefinition()`, the custom block
registry and the rest of `@pwfabric/authoring` are gone in 5.0, with the
`__pwfabric_sdk` global the renderer used to seed. Move a block's
`defineBlock({ … })` options into its `manifest.json` (`definition.props`,
`defaultProps`, `canHaveChildren`, `traits`…), export the component as the
module's default, and run `pwf validate`. See
[Upgrading to 5.0](/upgrading-to-5).

## Start from the CLI

`pwf` writes both files, so the manifest and the component start from a
valid skeleton:

```bash
pwf create --pack my-blocks --requires foundation.pwpack
cd my-blocks
pwf add block data/pricing-card
```

[`pwf create --pack`](/cli#pwf-create---pack) writes an empty pack standing on
the [foundation](/foundation) (shipped with pwf as
`foundation/foundation.pwpack` in the `@pwfabric/cli` package);
[`pwf add block`](/cli#pwf-add-block) writes
`atoms/blocks/data/pricing-card/manifest.json` (no props yet, a `knowledge`
skeleton) and a `component.tsx` that renders from its props. Declare each prop
in the manifest, read it in the component, then `pwf validate` and `pwf pack`.
The rest of this page is what goes into those two files.

```json
{
  "id": "data.pricing-card",
  "kind": "block",
  "version": "0.1.0",
  "category": "data",
  "name": "pricing-card",
  "state": "stable",
  "knowledge": {
    "purpose": "One plan of a price list: its name, price, what it includes and a button to choose it.",
    "useCases": ["A pricing page that compares two to four plans side by side."],
    "composesWith": ["layout.grid"],
    "antiPatterns": ["A single price in running text: write it in a text block."]
  },
  "definition": {
    "props": [
      { "name": "title", "type": "string", "default": "", "jsonSchema": { "type": "string" }, "copy": true },
      { "name": "price", "type": "number", "default": 0, "jsonSchema": { "type": "number", "minimum": 0 } },
      { "name": "currency", "type": "string", "default": "USD", "jsonSchema": { "type": "string", "minLength": 3, "maxLength": 3 } },
      { "name": "features", "type": "string[]", "default": [], "jsonSchema": { "type": "array", "items": { "type": "string" } }, "copy": true },
      { "name": "chooseLabel", "type": "string", "default": "", "jsonSchema": { "type": "string" }, "copy": true },
      { "name": "highlighted", "type": "boolean", "default": false, "jsonSchema": { "type": "boolean" } }
    ],
    "events": [
      { "name": "block:click", "description": "The visitor chose this plan; the payload is { plan: <title> }." }
    ],
    "defaultProps": { "title": "", "price": 0, "features": [] },
    "canHaveChildren": false
  }
}
```

```tsx
import type { ReactElement } from 'react'
import type { Block } from '@pwfabric/contracts'

interface PricingCardProps {
  readonly title: string
  readonly price: number
  readonly currency: string
  readonly features: readonly string[]
  readonly chooseLabel: string
  readonly highlighted: boolean
}

interface Props {
  readonly block: Block
  readonly props: PricingCardProps
  readonly context: {
    readonly locale?: string
    readonly onEvent?: (event: { type: string; blockId: string; payload?: unknown }) => void
  }
}

export default function PricingCard({ block, props, context }: Props): ReactElement {
  const price = new Intl.NumberFormat(context.locale, { style: 'currency', currency: props.currency }).format(props.price)
  return (
    <div data-block-id={block.id} style={{ border: props.highlighted ? '2px solid var(--pw-color-primary)' : '1px solid var(--pw-color-border)' }}>
      <h3>{props.title}</h3>
      <p>{price}</p>
      <ul>{props.features.map((f, i) => <li key={i}>{f}</li>)}</ul>
      <button type="button" onClick={() => context.onEvent?.({ type: 'block:click', blockId: block.id, payload: { plan: props.title } })}>
        {props.chooseLabel}
      </button>
    </div>
  )
}
```

`pwf build` copies the manifest's `definition.props` into the app's
`blocks/manifest.json`, and the renderer applies them before the component
renders: the component reads `props.currency` and gets `'USD'` when the
placed block left it out; it needs no `?? 'USD'` of its own. The block holds
no words of its own: every word a visitor reads (`title`, `chooseLabel`) is a
`copy` prop the app sets. A receipt places it by its type:

```json
{ "id": "pro", "type": "pricing-card", "props": { "title": "Pro", "price": 29, "currency": "EUR", "features": ["Every page", "Sign-in"], "chooseLabel": "Choose Pro", "highlighted": true } }
```

## The manifest

| Member | Meaning |
|---|---|
| `id` | `<category>.<name>`, the folder's own path (the folder is what the build reads: `atoms/blocks/data/pricing-card/` is the block type `pricing-card`) |
| `kind` | `"block"` |
| `version`, `name`, `state` | The block's version, display name, and `stable` · `beta` · `alpha` · `deprecated` · `experimental` |
| `category` | The family: `layout`, `text`, `media`, `control`, `form`, `data`, `feedback`, `overlay`, `container`… |
| `knowledge` | `purpose` (one sentence), `useCases`, `composesWith`, `antiPatterns`: what a composer, a person or a model, reads to choose the block |
| `definition.props` | The props the block takes ([Props](#props)) |
| `definition.defaultProps` | The props a **new** instance starts with when an editor places the block. Not a second set of defaults: a prop missing from a placed block takes its declared `default` |
| `definition.canHaveChildren` | Whether the block takes child blocks |
| `definition.events` | The events the block emits: `{ name, description, payload? }`, each `name` `<namespace>:<name>` and unique (`BLOCK_EVENT_INVALID` otherwise) |
| `definition.messages` | The app's `ui.*` words the block reads of its own, with the prop that replaces each, and `when` it reads one (a prop that is set, `is` one of some values, or, since 5.3.0, a list prop that `includes` one of them); `pwf validate` reports one the app does not set (`MESSAGES_MISSING`), and `pwf_describe_block` lists them |
| `definition.traits`, `allowedChildTraits`, `allowedParents` | An open trait vocabulary (kebab-case) a container restricts its children by, such as `form-field` or `nav-action` |
| `definition.icon`, `definition.tokens`, `definition.origins` | A glyph for pickers; the look tokens a theme may set for the block; the origins its own code reaches, by CSP directive |

Source: `packages/contracts/src/fabric/atom.ts` (`AtomFileManifest`,
`AtomBlockDefinitionMetadata`, `BlockEvent`).

## Props

Each entry of `definition.props` is a `BlockPropDescriptor`:

| Field | Type | Meaning |
|---|---|---|
| `name` | `string` | The prop's name |
| `type` | `string?` | For people: the type as TypeScript would write it (`"sm" \| "md"`). No check reads it |
| `default` | `unknown?` | The value the block gets when the placed block does not set the prop. Wins over `jsonSchema.default` |
| `required` | `boolean?` | `true`: a placed block must set it (there is no default to fall back on) |
| `jsonSchema` | `PropShape?` | The prop's shape, in the JSON-Schema subset below. Absent: any value, unchecked |
| `bindable` | `boolean?` | `false`: the prop takes a literal only, and a `{{…}}` in it renders as written. Absent means bindable |
| `bindableFrom` | `string[]?` | Since 5.3.0. The roots a binding in the prop may read (`["state"]`; `[]` for helpers and literals only, such as `t('…')`). For a prop whose value the block acts on (a toast's posts, a table's row actions), so data read from a source cannot make the app run an action. A binding that reads another root is an error, `BLOCK_PROP_BINDING_SOURCE`, and resolves to nothing |
| `copy` | `boolean?` | `true`: the prop is words a visitor reads, the app's to write in its own language |
| `withChildren` | `boolean?` | `false`: the prop feeds a mode the block's children replace (a list's own rows); set on a block that has children it is ignored (`BLOCK_PROP_WITH_CHILDREN`) |
| `description` | `string?` | For people and tools |

A shape (`PropShape`) reads these JSON-Schema keywords and no others:

| Applies to | Keywords |
|---|---|
| any value | `type` (one JSON type or a list: `string`, `number`, `integer`, `boolean`, `object`, `array`, `null`), `enum`, `const`, `default`, `anyOf`, `oneOf` |
| numbers | `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum` |
| strings | `minLength`, `maxLength`, `pattern` (a `u`-flag RegExp), `format` (`email`, `uri`, `url`, `uuid`, `date`, `date-time`, `color`; another format is not checked) |
| arrays | `items` (the shape of every item), `minItems`, `maxItems` |
| objects | `properties`, `required`, `additionalProperties` (`false`, or the shape of every other member) |
| people and tools | `description`, `title`, `examples` (not checked) |

`pwf validate` warns (`BLOCK_PROP_DECLARATION`) on a keyword outside this
list, a `type` that is not a JSON type, a `pattern` that is not a valid
RegExp, or a default that does not fit its own shape.

### What the runtime does with them

Before a block renders, the renderer applies its declarations
(`applyBlockProps`):

- a missing prop gets its default (`default`, else `jsonSchema.default`); a
  missing member of an object prop, or of an array item, gets the default its
  own shape declares;
- a value of the wrong JSON type is coerced where that loses nothing: `"24"`
  → `24`, `"true"` → `true`, `24` → `"24"`;
- a value that still does not fit its shape is kept as written (coerced as
  far as it goes) and reported under `pwf dev`, never replaced by the default;
- a `null` where the shape takes no `null` counts as missing;
- a prop the declarations do not name passes through untouched.

It never throws. A prop that does not fit is a developer warning, printed
once per block type, prop and problem when the page runs under `pwf dev`;
a visitor sees nothing. Receipts are judged earlier: `pwf validate` and
`pwf build` check every placed block against its manifest and warn on an
undeclared prop (`BLOCK_PROP_UNKNOWN`), the wrong JSON type
(`BLOCK_PROP_TYPE`), a value outside its `enum` (`BLOCK_PROP_ENUM`), a value
that breaks the rest of its shape (`BLOCK_PROP_SHAPE`), and a `{{…}}` in a
prop declared `bindable: false` (`BLOCK_PROP_NOT_BINDABLE`).

Source: `packages/contracts/src/fabric/block-prop.ts`
(`BlockPropDescriptor`, `PropShape`, `applyBlockProps`, `checkPropValue`, `propShapeProblems`),
`packages/runtime/src/render/block-props.ts` (`blockPropsForRender`),
`packages/cli/src/commands/validate.ts`.

## The component

A React block's default export receives one object:

| Prop | Type | Meaning |
|---|---|---|
| `block` | `Block` | The placed block: its `id`, `type` and `style` |
| `props` | your props type | The placed block's props with the declarations applied: defaults filled in, values coerced, a value that does not fit kept as written |
| `children` | `ReactNode?` | The rendered child blocks, for a block with `canHaveChildren` |
| `context` | `BlockContext` | `onEvent` (send an event), `viewport` (the breakpoint), `locale` and `locales`, `icons` (the app's own icons), `interactionMode` (`'inert'` in an editor or preview: do not navigate or write then), and the base path and image adapter of the host |

The props type is an interface you write; nothing infers it from the
declarations and nothing checks it at run time. The compiler names the
default export `Component`; a component may declare how it is sized in a flex
row with a static `sizing` (`'intrinsic'` for a button or a badge, `'fill'`
for a bar, or a function of its props).

Source: `packages/runtime/src/render/types.ts` (`BlockComponentProps`,
`BlockContext`, `BlockSizingDeclaration`).

### Events

A block reports what the visitor did as an event named
`<namespace>:<name>`: `block:click`, `block:hover`, `form:submit`,
`form:change`, `input:change`, `media:play`, `media:end`, or a namespace of
the block's own. A React block sends it through `context.onEvent({ type,
blockId, payload })`; a `mount` block through `ctx.emit(type, payload)`.
Declare each in `definition.events` so a builder knows what a behavior can
listen to. A page's behavior runs actions when it hears one:

```json
{ "id": "choose-plan", "event": "block:click", "targetBlockId": "pro",
  "actions": [ { "type": "setState", "key": "plan", "value": "pro" } ] }
```

The actions are resolved in the page scope when the event fires (and, for a
block drawn for a row of a `repeat`, with that row's `item`); the payload is
for the host and for actions the block puts in it (`payload.action`).

5.0 is strict about the name: a dotted (`block.click`) or bare (`click`)
event reaches no behavior, and the renderer says so once per name on the
console. A host reads `event.type`; the 4.x `canonicalType` is gone.

Source: `packages/contracts/src/fabric/surface-events.ts` (`SURFACE_EVENTS`),
`packages/contracts/src/fabric/surface-schema.schema.ts`
(`surfaceBehaviorSchema`).

### Where the block sits

The renderer draws each placed block inside a wrapper (`data-block-wrapper`),
and the layout keys of the block's `style` (margins, `maxWidth`, the flex and
grid item keys, `position`, `zIndex`, `alignSelf`) go to that wrapper, which
is the item of the parent's grid or flex row (the
[specification](https://github.com/pwfabric/pwfabric/blob/main/spec/receipt.md#2-block-node), receipt §2). Everything
else in `style` goes to the component's root. Two consequences:

- To make a block fill its cell (cards of equal height in a row), give it
  `"style": { "height": "100%" }`, and let the component's root take the
  height: a root that sets its own height ignores it.
- `alignSelf` moves the cell within its parent, not the block within the
  cell: `alignSelf: "stretch"` on a card that does not fill its cell changes
  nothing; `height: "100%"` does.

Since 5.3.0, `style.order` and `style.display: "none"` (flat, or at the
breakpoints a map names) act on the wrapper too, so the parent reorders the
block and a hidden block leaves no gap. A font-relative `maxWidth` (`20ch`) is
measured in the block's own font (since 5.4.0 also when the block or the theme
sets it; before, only the `fontSize` of its `style` counted). A number in `style` (`order: 2`,
`zIndex: 3`) is kept; it was dropped. A `{{…}}` in `style` is never resolved,
and `pwf validate` refuses it (`BLOCK_STYLE_EXPRESSION`).

Only a block at the top of the page takes the page's default column span.
Since 5.3.0 a child of any block, a pack's or the app's own container
included, gets no default `grid-column`, so a container that lays out its
children in a CSS grid of its own is not broken by it; write `layout.span`
on the child where a span is meant, and it is kept.

## A block without React: `mount`

New in 5.0, a block module may export `mount` instead of a React component.
The engine hands it an element of its own and the props; the block draws
into the element with the DOM, with Lit (`lit-html`, served to the page as
one shared module), or with anything else the compiler lets it import, and
returns how the engine reaches it afterwards. The file is still
`component.tsx`, and the manifest is the same.

```tsx
import { html as lit, render } from 'lit-html'

type Props = { readonly label: string; readonly start: number }

// The first frame, drawn by the static first paint (no DOM: string work only).
export function html(props: Readonly<Record<string, unknown>>): string {
  const p = props as Props
  return `<button type="button">${escape(p.label)} ${p.start}</button>`
}

export function mount(el: HTMLElement, props: Readonly<Record<string, unknown>>, ctx: { emit(type: `${string}:${string}`, payload?: unknown): void }) {
  let p = props as Props
  let count = p.start
  el.replaceChildren() // the first frame html() drew; Lit draws its own
  const draw = () =>
    render(lit`<button type="button" @click=${() => { count += 1; draw(); ctx.emit('block:click', { count }) }}>${p.label} ${count}</button>`, el)
  draw()
  return {
    update(next: Readonly<Record<string, unknown>>) { p = next as Props; draw() },
    unmount() { render(null, el) },
  }
}

export const sizing = 'intrinsic'

function escape(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string)
}
```

| Export | Meaning |
|---|---|
| `mount(el, props, ctx)` | Draws the block into `el` (whose own box is `display: contents`). Returns `{ update?(props, ctx), unmount?() }`; without `update` the engine unmounts and mounts again when the props change. The props are compared by value first (since 5.3.0), so a poll that answers the same data calls neither |
| `html(props, ctx)` | Optional: the first frame as HTML, drawn by the static first paint and kept until `mount` runs on the same element, which takes it over or replaces it |
| `sizing` | Optional: as a React block's static |

`ctx` carries `blockId`, `blockType`, `locale`, `interactive` (`false` on an
inert page), `word(id, vars?)` (the app's word for a `ui.*` id), `emit(type,
payload?, { part? })`, `signal` (aborted when the block leaves the page),
`placeChildren(el, index?)` (where the engine draws the child blocks of a
container), `children`, `style`, `icons` and `viewport`.

On a page change in a layout, a page's own blocks are mounted fresh (since
5.3.0): a block with the same id on the next page gets `mount` again, not
`update`, and starts from that page's state. Only the layout's blocks live on.

Source: `packages/contracts/src/fabric/block-module.ts` (`BlockMount`,
`BlockMountContext`, `MountedBlock`, `BlockFirstFrame`),
`packages/runtime/src/render/mount-adapter.tsx` (`componentFromMount`).

## A block the app gives the renderer

The declarations are applied the same way wherever the block's code comes
from. A block's definition is its descriptor: the `blocks/manifest.json` entry
(`DynamicBlockDescriptor`) whose `definition` is the manifest's. Its code is
either **loaded** from the descriptor's `moduleUrl`, or **given**: an app that
bundles its blocks passes them to the renderer as `components`, by block type.
A given component is drawn as given (its module is not loaded) and gets its
props exactly as a loaded one does: defaults, coercion and `bindable: false`
all come from the descriptor.

So an app that bundles its blocks passes both: the descriptors through
`DynamicArtifactProvider` (or the `blocks` option of the renderer in
`@pwfabric/runner/embed`) and the code as `components`.

```tsx
import { BlockSurfaceRenderer, DynamicArtifactProvider } from '@pwfabric/runtime'
import descriptors from './build/blocks/manifest.json'
import PricingCard from './atoms/blocks/data/pricing-card/component'

export function Page({ surface }) {
  return (
    <DynamicArtifactProvider dynamicBlocks={descriptors}>
      <BlockSurfaceRenderer surface={surface} components={{ 'pricing-card': PricingCard }} />
    </DynamicArtifactProvider>
  )
}
```

The app does not apply a block's props itself. Of a descriptor whose block is
given, the renderer reads `blockType` and `definition` only. A block type
with no descriptor has no declarations and gets its props as written.

Source: `packages/runtime/src/render/dynamic-artifact-context.tsx`
(`DynamicArtifactProvider`), `packages/runtime/src/render/renderer.tsx`
(`renderBlock`), `packages/runner/src/embed/fat.ts` (`components`).

## Checking a block

`pwf validate` is the check, for a pack folder or an app folder. Of a block it
reports, among others: a prop declaration the runtime cannot read
(`BLOCK_PROP_DECLARATION`), an event name that is not `<namespace>:<name>`
(`BLOCK_EVENT_INVALID`), a source that imports `zod` (`BLOCK_IMPORTS_ZOD`),
a relative import of another block's file (`BLOCK_IMPORT_NOT_COMPANION`), and
a placed block that sets a prop its manifest does not declare
(`BLOCK_PROP_UNKNOWN`). `pwf pack` validates first and refuses on errors.

```console
$ pwf validate
@pwpack/my-blocks@0.1.0: valid (0 errors, 0 warnings; layout canonical; 1 atoms)
```

## Moving from a zod schema

Before 3.0 a block declared its props twice: a zod `schema` in the block
module and the descriptors of its manifest. Since 3.0 the manifest is the only
one. A block source that imports `zod` is an error in `pwf validate`
(`BLOCK_IMPORTS_ZOD`) and in `pwf build` (the compiler's `ZOD_IMPORT`).

```bash
pwf migrate blocks ./my-pack --check   # report only; exit 1 when a manifest would change
pwf migrate blocks ./my-pack           # write the merged definition.props
```

For each block folder (a `manifest.json` of kind `block` beside its entry),
the command reads the zod schema (the definition's `schema`, or an exported
`*PropsSchema`) and the manifest's `definition.props`, reports every
disagreement (`only-in-schema`, `only-in-manifest`, `type`, `default`,
`enum`, `required`, `unrepresentable`) and writes the merged list: shape,
default and required from the schema, which is what rendered until then;
`bindable`, `copy`, `description` and the `type` string from the manifest.
`--json` prints the raw result per block. Only the block module's top-level
code runs; React and the engine are inert stand-ins.

Then, in each block: delete the `zod` import and the schema, drop any
`?? fallback` the declared defaults now cover, export the component as the
module's default, and run `pwf validate`.

Source: `packages/cli/src/commands/migrate.ts`,
`packages/cli/src/commands/lib/migrate-blocks.ts`.

## Shipping the block

A block leaves your machine as pwpack source (`pwf pack` writes the
`.pwpack`) and arrives on a page as a hash-pinned ES module listed in the
app's `blocks/manifest.json`. Both shapes are in
[How a block reaches a page](/authoring#how-a-block-reaches-a-page).

## See also

- [Patterns](/authoring/define-factory): a block tree with slots, applied to make a page
- [Capabilities](/authoring/define-capability): functions an app calls in an expression or an action
