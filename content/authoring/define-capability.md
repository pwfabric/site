---
title: Capabilities
description: A capability in PWFabric 5.0 — an atom with no view that offers an app helpers, called in an expression, and actions, run by a behavior — its manifest (namespace, helpers, actions), its handler.ts, how an app calls it and how a build ships it.
updated: 2026-12-23
---

# Capabilities

A capability is a pack atom with no view of its own: functions an app calls.
It offers **helpers**, called in an expression (`{{iban.format(state.iban)}}`),
and **actions**, run by a behavior or a block's action
(`{ "type": "capability", "capability": "iban", "action": "check" }`). Use one
for what a block should not do: formatting and checking values, small sums,
an export, a call to a host service.

```text
atoms/capabilities/<name>/manifest.json   what it offers: its namespace, helpers and actions
atoms/capabilities/<name>/handler.ts      the module that exports them
```

The atom's id is `capability.<name>` (4.x wrote `platform/<name>`).

**From 4.x.** In 4.x a capability atom was a declaration (an id, a typed
contract, an executor, built with `defineCapability()`) that no app could
call by name. 5.0 makes it callable: a 4.x capability atom (one without
`namespace`) is reported `CAPABILITY_NOT_CALLABLE` and never shipped. The
engine's own services a page binds (`platform/persistence` for data and
state, `platform/entities` for records) are unchanged: see
[Data and receipts](/self-host/data). See [Upgrading to 5.0](/upgrading-to-5).

## The manifest

```json
{
  "id": "capability.iban",
  "kind": "capability",
  "version": "0.1.0",
  "name": "IBAN",
  "state": "stable",
  "namespace": "iban",
  "helpers": [
    { "name": "format", "description": "An IBAN in groups of four characters." }
  ],
  "actions": [
    { "name": "check", "description": "Whether an IBAN is well formed: { ok: boolean }." }
  ]
}
```

| Member | Required | Meaning |
|---|---|---|
| `namespace` | yes | `^[a-z][a-z0-9_]{0,31}$`: what an app writes before the dot. Unique among the app and the packs it pins (`CAPABILITY_NAMESPACE_DUPLICATE`) |
| `helpers` | one of the two | `{ name, description }[]`: the helpers the module exports |
| `actions` | one of the two | `{ name, description, input? }[]`: the actions it exports; `input` is an optional JSON Schema of their input |

A name is `^[a-z][A-Za-z0-9_]{0,63}$`, unique within the capability. The
manifest names what the module exports, so a builder and a validator know
them without running it; a fault in it is `CAPABILITY_INVALID` (an error).

## The module

```ts
export const helpers = {
  format: (iban: unknown): string =>
    String(iban ?? '').replace(/\s+/g, '').replace(/(.{4})/g, '$1 ').trim(),
}

export const actions = {
  check: async (input: { iban?: unknown }): Promise<{ ok: boolean }> => ({
    ok: /^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(String(input.iban ?? '').replace(/\s+/g, '')),
  }),
}
```

- **Helpers** are synchronous and pure: they run while a page is drawn, the
  static first paint included, with no DOM, no network and no state.
- **Actions** take a JSON object and a context (`signal`, aborted when the
  page goes; `locale`; `interactive`, `false` on an inert page, where an
  action must not write or send) and return a JSON value or a promise of one.
  Only JSON reaches the page.

## Calling it from a page

A helper is called in any expression, `{{<namespace>.<helper>(…)}}`. A page's
own names (a source, a state key) win over a namespace of the same name.

```json
{ "id": "pay-to", "type": "text", "props": { "content": "Pay to {{iban.format(state.iban)}}" } }
```

An action is run by a behavior (or a block's `action` prop):

```json
{
  "capability": "platform/persistence",
  "required": true,
  "config": {
    "initialState": { "iban": "TR330006100519786457841326", "check": null, "checking": false },
    "behaviors": [
      {
        "id": "check-iban",
        "event": "block:click",
        "targetBlockId": "check",
        "actions": [
          { "type": "capability", "capability": "iban", "action": "check",
            "input": { "iban": "{{state.iban}}" }, "loadingKey": "checking", "resultKey": "check" }
        ]
      }
    ]
  }
}
```

| Member | Meaning |
|---|---|
| `capability`, `action` | The namespace and the action's name, written as text. Since 5.3.0 they are kept as written and never resolved, so a row or page state cannot choose which capability action runs |
| `input` | A JSON object, resolved like the rest of the action |
| `loadingKey` | A state key set to `true` while the action runs |
| `resultKey` | A state key that receives the JSON result |
| `errorKey` | A state key that receives the reason of a failure (cleared when it starts); the failure is also written to the console |
| `onSuccess` | Page actions run after it succeeded; a string in them may read `result`, and reads `resultKey` as set. A `write`, a `capability` or an `auth:*` action there is not run (`ON_SUCCESS_NOT_RUN`) |

An inert page (an editor, a preview) runs nothing. A `when:true` behaviour,
which runs when an expression turns true rather than when the visitor does
something, never runs a capability action: `pwf validate` refuses it
(`WHEN_TRUE_ACTION_REFUSED`) and the runtime drops it (see the
[5.3.0 changelog](/changelog#530)).

## How a build ships it

`pwf build` compiles every capability atom of the app and its pinned packs
and ships the ones the app uses (an expression that calls `<namespace>.` or
an action naming the namespace, anywhere in `app/`) as
`capabilities/<namespace>.<hash>.mjs`, listed in
`capabilities/manifest.json`:

```json
[{ "namespace": "iban", "moduleUrl": "capabilities/iban.34ade4a4.mjs", "integrity": "<sha256 hex>",
   "helpers": ["format"], "actions": ["check"], "execution": { "mode": "trusted", "profile": "native" } }]
```

Each module carries its integrity and the build's execution decision, as a
block module does. The runner verifies a module's bytes before evaluating it
and loads the modules before the first page is drawn, so a helper draws in
the first frame; the boot script's `manifestLocks` lock the manifest. A
capability of a pack drawn from its `view/1` data only is not shipped
(`EXECUTION_BLOCKED`).

Source: `packages/contracts/src/fabric/capability-module.ts`
(`CapabilityModule`, `CapabilityActionContext`, `CAPABILITY_NAMESPACE_PATTERN`,
`CapabilityModuleDescriptor`),
`packages/contracts/src/fabric/surface-schema.schema.ts` (the `capability`
action), `packages/runtime/src/capability-modules.ts`,
`packages/cli/src/dev/capabilities.ts`; the specification's
`capability-module.md`.

## `defineCapability()` in a host

`@pwfabric/contracts` (and `@pwfabric/core`) still export
`defineCapability()` and `CapabilityBuilder`, a fluent builder of `Capability`
objects for code that runs in a host. They are not how an app calls a
capability: an app reaches functions only through a capability atom as above.

## See also

- [Writing a block](/authoring/define-block): the units a page places
- [Patterns](/authoring/define-factory): a block tree with slots, applied to make a page
