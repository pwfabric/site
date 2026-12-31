---
title: Changelog
description: Where PWFabric's release history is kept — the GitHub releases of pwfabric/pwfabric, the changelog of each package, and the list of stable releases published there.
updated: 2026-12-31
---

# Changelog

The official record of PWFabric releases is the
[releases page of `pwfabric/pwfabric`](https://github.com/pwfabric/pwfabric/releases)
on GitHub. What changed in each version is written in the changelog of each
package, `packages/<name>/CHANGELOG.md` in the
[engine repository](https://github.com/pwfabric/pwfabric).

## Tags

| Tag | What it releases |
|---|---|
| `vX.Y.Z` | The core packages, released together under one version: `contracts`, `core`, `runtime`, `runner`, `compiler` and `pack` (up to 4.x also the `embed` shim, removed in 5.0) |
| `cli@X.Y.Z` | `@pwfabric/cli`, which has a version line of its own |
| `v…-next.N`, `cli@…-next.N` | An internal prerelease: not on npm, never `latest` |

How to install the current stable release, from the npm public registry,
is on the [Quickstart](/quickstart). What to change when you move
to a new major version is in the upgrade guides:
[Upgrading to 5](/upgrading-to-5), [Upgrading to 4](/upgrading-to-4), [Upgrading to 3.5](/upgrading-to-3-5) and
[Upgrading to 3.0](/upgrading-to-3).

## 5.6.0

Released 2026-12-31: the core packages as `v5.6.0` and `@pwfabric/cli` as
`cli@5.6.0`, with `@pwpack/foundation` 4.5.0 inside. No app needs a change:
install the new `pwf`, then build and deploy it again.

- **Pictures of an API that stops signing its addresses** are read with the
  visitor's token. Microsoft does this to SharePoint and OneDrive files on
  1 April 2027. A connector that shows small pictures from there should declare
  `thumbnail.content` before that day ([files](/self-host/data)).
- **`npx @pwfabric/cli@5.6.0` installs the same dependencies every time**, on
  every system: the package carries a lockfile that npm reads.
- **Foundation 4.5.0:** the `color` of a `text` can come from data.
- Fixed: `pwf validate` no longer reports `FIELD_UNKNOWN` for a prop that names a
  page state key or a storage key.

## 5.5.0

Released 2026-12-30: the core packages as `v5.5.0` and `@pwfabric/cli` as
`cli@5.5.0`, with `@pwpack/foundation` 4.4.3 inside. An app that runs on its
own needs no change: install the new `pwf`, then build and deploy it again.

- **Security, for a host that opens apps with `createAppLibrary`:** a token of
  its session goes only to the web address of the resource it is for, and no
  engine module of an app's folder is loaded. Update the host. Some hosts must
  add a setting: [the app library](/self-host).
- **Security: an app's own icons are sanitised when it is mounted**, not only by
  the build.
- **`pwf archive` writes a built app as one `.pwapp` file**, with no `tar`
  program and the same bytes on every operating system
  ([`pwf archive`](/cli#pwf-archive)).
- **An upload can be followed and stopped** when a declared connector stores the
  files: `statusKeys.progress` counts them, and the action `cancelWrite` stops
  the write ([files](/self-host/data)).
- **A file that is no picture keeps its own address** in a declared connector:
  `media.fileAddress`. `write.upload.maxBytesByType` lets one entity type take
  larger files than the rest.

## 5.4.0

Released 2026-12-27: the core packages as `v5.4.0` and `@pwfabric/cli` as
`cli@5.4.0`, with `@pwpack/foundation` 4.4.3 inside. A 5.3 app needs no
change: install the new `pwf`, then build and deploy the app again, since a
built app carries its own copy of the engine.

- **An app can name the sites that may show it in a frame**: `frameAncestors`
  in `app/plan.json`, a list of exact `https` origins
  ([the build's policy](/cli#sites-that-may-frame-the-app)). Without it nothing
  changes: no site may.
- **A visitor who scrolls before the app has started stays where they are.** On
  a slow connection the page went back to its `#section`, or to its top.
- **A `maxWidth` in `ch` or `em` counts the block's own characters.** It was
  measured in the font around the block unless the block's `style` set a
  `fontSize`, so a heading in the theme's size was narrower than asked. If you
  corrected such a number by hand, look at it again: the block is now as wide
  as it says.
- **The whole of a linked card is a link**: a click on a positioned, animated
  or transformed child of a `card` with `href` opens it. A control in the card
  keeps its own click.

## 5.3.2

Released 2026-12-25: the core packages as `v5.3.2` and `@pwfabric/cli` as
`cli@5.3.2`, with `@pwpack/foundation` 4.4.2 inside. It carries many security
fixes, so we recommend that everyone updates: install the new `pwf`, then build
and deploy the app again, since a built app carries its own copy of the engine.

- **The visitor's token stays where it belongs.** A link cannot choose the host
  of a request through page state, an address a server may read with a `..` in
  it is not under the declared base, and a session without a data service sends
  the token only to `GET` sources under `apiBaseUrl`, never over plain `http`.
- **One person's data ends with their session.** Nothing read for the first
  person in a tab reaches the next. A sign-out the gateway did not hear is not
  undone by the next page load, and signing out revokes the refresh token where
  the issuer offers it.
- **A link cannot fake how an action ended.** `statusKeys`, `loadingKey`,
  `errorKey` and `resultKey` are read from the address only when the page lists
  them in `urlState`.
- **A value cannot end its own style rule.** What could is left out, and
  `pwf validate` names a theme value it leaves out (`THEME_VALUE_UNSAFE`).
- **A pack from somebody else is read within limits**, and script in its public
  HTML, XML and SVG files is found by reading the tags.
- **`pwf pack` and `pwf add` leave a credential-like key of a connection out of
  the archive.** Before, it was reported as dropped and still packed. If you
  shared such a pack, replace the credential and pack again.
- **A new warning**: a `{{…}}` that reads a name nothing on the page provides
  (`EXPRESSION_NAME_UNKNOWN`).
- **A number in a state style is pixels**, as in `style`:
  `"hover": { "borderRadius": 8 }`. So is one in a responsive `style` value. An
  app that wrote such numbers is now drawn with them.
- An avatar's `fallbackColor` can come from data.

## 5.3.1

Released 2026-12-24: the core packages as `v5.3.1` and `@pwfabric/cli` as
`cli@5.3.1`, with `@pwpack/foundation` 4.4.1 inside. It carries security
fixes, and a 5.3.0 app needs no change: install the new `pwf`, then build and
deploy the app again, since a built app carries its own copy of the engine.

- **Two apps in one page keep their own code.** Connector engines,
  capabilities and block modules of the same name are no longer shared, so one
  app's connection is never served by the other's engine.
- **An open page shows nothing of the person who left.** When somebody signs
  out, or somebody else signs in, their rows, state and typed text go at once.
- **Value checks run in linear time**: the font stack of an
  [edit policy](https://github.com/pwfabric/pwfabric/blob/main/spec/app-manifest.md#6-the-edit-policy)
  or a block token, and an app icon's `transform`. The same values are
  accepted and refused as before.
- **A text box written with only `stateKey` keeps the focus** while the
  visitor types. In 5.3.0 every letter replaced the field.
- **A keyed write** retried with the same input in another member order
  returns its first result, and a key stays unused until the write ran.
- **`endSession`** in the `issuer` of `auth.json`: signing out can also end the
  session at an external issuer
  ([Visitor sign-in](/self-host/session)). Off unless the app asks for it.
- `pwf <command> --help | head` no longer ends with an `EPIPE` stack trace.

## 5.3.0

Released 2026-12-23: the core packages as `v5.3.0` and `@pwfabric/cli` as
`cli@5.3.0`, with `@pwpack/foundation` 4.4.0 inside. Some checks are new and
some behaviour changed for 5.2 apps: what to look at is in
[Upgrading to 5, §13](/upgrading-to-5#13-from-52-to-53).

- **What data or the address can do is closed.** A `{{…}}` a visitor brought
  in through the address or the session stays text. `map` evaluates only an
  expression written in the page (`MAP_EXPRESSION_COMPUTED` otherwise). A
  capability action's `capability` and `action` are never resolved, so data
  cannot choose which one runs. A templated link cannot turn into another
  site (`/{{x}}` with `x` = `/evil.com`). An expression reads a value's own
  data only (`constructor`, `__proto__` never resolve). The content security
  policy takes an origin only from a real address, not from a field's
  `pattern`.
- **`newId()`**, a new random, URL-safe id of 22 characters on every call,
  for a key the page makes itself:
  `{ "type": "setState", "key": "draftId", "value": "{{newId()}}" }`. A
  `form` with **`submissionRef`** (`"submissionRef": "ref"`) sends one such
  reference under that field per filled-in form: the same on a resend after
  an error, a new one after a reset, so a server can tell a form sent twice.
- **`print`, `copy` and `share`**, three page actions: `{ "type": "print" }`
  opens the browser's print dialog; `{ "type": "copy", "text": "…" }` puts
  text on the clipboard; `{ "type": "share", "url": "…", "title"?, "text"? }`
  opens the device's share sheet and copies the address where there is none.
  `resultKey` is set to `"copied"` or `"shared"`, and `errorKey` receives the
  reason of a failure (closing the share sheet is none). Foundation's
  `button` and `chip` take them. A built page prints dark ink on white, with
  the navigation chrome left off.
- **`now()` and `today()` stay current.** `now(minutes = 0)` is the
  visitor's local date and time to the minute, `YYYY-MM-DDTHH:mm`, the form a
  `datetime-local` field stores. A page that reads either is resolved again
  every minute, midnight included; a page that reads neither has no tick. The
  first frame the build writes has no clock (both empty), so hydration
  matches, and the visitor's day comes in after it: a date limit
  `max: "{{today()}}"` is the visitor's day, not the build's. `formatDate`
  writes the time of day (`HH`, `H`, `hh`, `h`, `mm`, `ss`, `a`) and reads
  `YYYY`, `YY`, `DD` and `D`.
- **A `when:true` behaviour** (`"event": "when:true"`, `"when": "{{…}}"`)
  runs its actions once each time the expression turns from false to true;
  true when the page opens is no change. Its baseline is read once the page
  has settled. Because nobody may have caused the change on purpose (a source
  answering, an address seed), it runs page actions only: `setState`,
  `addToState`, `removeFromState`, `refresh`, `refreshAll`, `showBlock`,
  `hideBlock`, an in-app `navigate`, `print`, `copy` and `share`. A `write`, a
  `capability`, a `download`, an `auth:*` action or a `navigate` off the app
  is refused by `pwf validate` (`WHEN_TRUE_ACTION_REFUSED`) and dropped by the
  runtime.
- **One record by id.** A `rest` or `entity` source with `recordId`
  (`"{{state.id}}"`) asks `GET <endpoint>/<id>` and binds the record object,
  answered by the `view` grant. See
  [One record by id](/self-host/data#one-record-by-id).
- **Forms.** Every control that keeps a value in page state takes `value`:
  `textarea` and `select` do now, as `input` did, and a control with only
  `stateKey` shows what page state already holds (a select whose
  `?status=open` was in the address showed nothing chosen). A `write` in a
  form's `onSubmitAction` with no `values` sends the submitted fields. A
  write's `onError` runs page actions once it has failed, and both
  `onSuccess` and `onError` read its `statusKeys` as just set. A required
  field hidden by `visibleWhen` no longer blocks the submit. A `POST` or a
  `PATCH` is never sent twice by the HTTP connector, and an action list waits
  for each `write` before the next action.
- **Pages draw what they hold.** On a page change in a layout the page's own
  blocks mount fresh and only the layout's live on; a block with the same id
  and another type draws its own type. A child of a pack's or the app's own
  container gets no default page span. `style.order`, `style.display: "none"`
  and numbers in `style` work. A boolean prop that reads a source with no
  answer yet is `false` until the answer. A refresh that answers the same
  data draws nothing again.
- **Navigation.** Back restores the scroll position. A query move that
  changes what the page reads arrives like a page. A page that cannot be
  loaded offline falls back to a document load. A link to a file the server
  answers (`/feed.xml`) stays a file, and `pwf check --links` lists one the
  build does not hold apart, as no failure. A record page's canonical address
  keeps the query keys its record and title read, and a canonical or a
  description the server wrote stays on the first load. See
  [Pages, routes and links](/self-host/envelope#pages-routes-and-links).
- **`pwf validate` and `pwf build` agree**: pages in subfolders are checked,
  a redirect from an address the app serves is refused by `validate` too
  (`PLAN_REDIRECT_INVALID`, PWF1306), a source the page only writes to is not
  fetched and gets no limit note, an interrupted build no longer blocks the
  next one, a font named with a digit (`Baloo 2`) is quoted, and a second
  shipped family for another script is used.
- **New findings**, each with its number: `SOURCE_RECORD_ID_INVALID` (3008),
  `SOURCE_RECORD_ID_SUGGESTED` (3009), `STATIC_DATA_EXPRESSION` (3010),
  `WRITE_VALUES_MISSING` (3011), `WHEN_TRUE_ACTION_REFUSED` (3012),
  `ENTITY_FIELD_RULE` (3108), `ACCESS_CREATE_CANNOT_ASSIGN` (4106),
  `ACCESS_VIEW_MISSING` (4107), `BLOCK_PROP_BINDING_SOURCE` (6108),
  `FRAME_ORIGIN_UNKNOWN` (6109), `BLOCK_STYLE_EXPRESSION` (6110),
  `BLOCK_KEY_UNKNOWN` (6111), `MAP_EXPRESSION_COMPUTED` (6113) and
  `BLOCK_KEY_NOT_READ` (6114); see [`pwf validate`](/cli#pwf-validate).
  `BLOCK_STYLE_USE_LAYOUT` (6112) is retired.
- **`pwf_describe_block`** lists the words a block reads of the app and when
  each is read. **`pwf dev`** signs in as `dev@example.test`.
- **Foundation 4.4.0**: row actions, paging, filters and selection on
  `table`; `fieldErrors`, `disabledWhen` and `submissionRef` on `form`; a
  notification region on `toast`; a modal the page opens; HTML bodies on
  `accordion`; and new words where they are used (see
  [Foundation](/foundation)).
- **The runtime contract** is `5.3`. A pack that declares an earlier `5.x`
  runs as before.

## 5.2.0

Released 2026-12-21: the core packages as `v5.2.0` and `@pwfabric/cli` as
`cli@5.2.0`, with `@pwpack/foundation` 4.3.0 inside. Two checks can stop a
build that passed before: `HOST_SUBPATH_IMPORT` and `SOURCE_CYCLE`.

- **Every finding has a number**, printed before its code:
  `PWF2232 PACK_NOT_CACHED`. The code stays the finding's name, and
  `--json` output carries `number` beside `code`. A script that reads the
  printed text by the code at a fixed place must allow for the number. The
  list is `@pwfabric/contracts/findings`.
- **`pwf validate` refuses what `pwf build` refuses**, and `pwf build` prints
  every warning of `pwf validate`, each once. `pwf pack` refuses the same.
  No app that builds before is refused.
- **An import the page cannot resolve is refused.** A block or capability that
  imports a part of a package the page carries, such as `react-dom/client`,
  is `HOST_SUBPATH_IMPORT`, an error; it was a warning of the build, and the
  block never loaded in the browser. Import from the package itself.
- **`SOURCE_CYCLE`** (error): sources whose queries read each other in a
  circle. **`ON_SUCCESS_NOT_RUN`** (warning): an `onSuccess` that is not run
  where it is written.
- **`pwf dev` prints what `pwf validate` and `pwf build` report**; it said
  nothing of them. The page is still served whenever it can be made, and
  `/_pwf/status` carries `served` beside the findings.
- **A page's rules stay on that page.** `hideOn`, `showOn`, states and
  responsive styles that two pages wrote alike were moved to a stylesheet
  every page links, and reached a third page. `assets/theme.<hash>.css` writes
  a theme's values once for all the pages that wear it: 74 pages in 4 themes
  went from 1,068 KB to 80 KB.
- **Sources that read each other's rows.** A source whose `query` reads
  another source's rows now gets them over HTTP, the app's own records
  included; it was sent as an empty list or as no condition, which answered
  with every record. `urlEncode` in a `rest` source's `endpoint` encodes once.
- **A page's data is asked for once on first load**, with its address, so a
  page opened without the id its record needs shows the not-found page.
- **An issuer that rotates refresh tokens** no longer signs people out by
  accident when tabs renew together; an `authorizeUrl` without a `tokenUrl`
  is used; an issuer that is slow or unreachable no longer keeps the page
  blank or signs anyone out. Tabs open across the upgrade count as separate
  sign-ins until closed.
- **`pwf upgrade --check`** lists the words a newer pack build asks the app
  for that its messages do not set, with the blocks that read them
  (`missingWords` in `--json`).
- **Removed codes** nothing could reach: `PACK_PIN_UNHASHED`,
  `RECEIPT_MISSING` and `FILE_INVALID`.
- **Foundation 4.3.0** fixes look faults found in forty themes (`app-rail`,
  `bottom-bar`, `segmented-control`, `form`, `skeleton`, `progress`, `toggle`,
  `avatar`, `file-dropzone`); no prop or name changed. An app may be asked
  for new words when it moves: `pwf validate` names them
  (`MESSAGES_MISSING`) and `pwf upgrade --check` names them before the move.
- **The runtime contract** is `5.2`. A pack that declares `"runtime"` `"5"`,
  `"5.0"` or `"5.1"` runs as before.

## 5.1.0

Released 2026-12-19: the core packages as `v5.1.0` and `@pwfabric/cli` as
`cli@5.1.0`, with `@pwpack/foundation` 4.2.0 inside. One check is new and can
stop a build: the first item below.

- **Sign-in methods are checked.** A `methods` in `auth.json` that names
  anything but `password` is an error, `AUTH_METHOD_INVALID`. An app that
  still names `google` or `github` stops building until it declares the
  sign-in under `providers`, or removes the name.
- **The visitor's language at the issuer.** The sign-in of an `external` app
  sends the locale the page is drawn in as `ui_locales`.
- **Account addresses as words.** `profileHref` and the `href` of an account
  link may be `{{t('…')}}`, so each language opens its own address.
- **`urlEncode(value)`** in an expression writes one value into an address
  whole: `/search?q={{urlEncode(state.q)}}`.
- **Local sign-in.** The stand-in issuer of `pwf dev` and `pwf run` signs a
  visitor in again.
- **Forms.** A form's `onSubmitAction` reads expressions (foundation 4.2.0).
- **Validation.** `pwf validate` reports an `app/host.mjs` that does not
  compile (`HOST_MODULE_INVALID`), and `pwf build` reports a `repeat` with no
  `children` as the warning it is.
- **The runtime contract** is `5.1`. A pack that declares `"runtime": "5"` or
  `"5.0"` is accepted as before.

## 5.0.1

Released 2026-12-18: the core packages as `v5.0.1` and `@pwfabric/cli` as
`cli@5.0.1`. It adds to 5.0.0 and removes nothing.

- **Files straight to storage.** A `rest` source takes
  `upload: { path, origins? }`: the browser sends a written file to an
  address your server signs ([Data and receipts](/self-host/data)).
- **Pictures from a connection.** A connection declares `origins` (`img`,
  `media`, `frame`), the hosts its data points at, and the build adds them to
  the app's content security policy.
- **A host hook.** An app may ship `app/host.mjs`, which exports
  `interaction` and `onInstance`; the build bundles it and the boot module
  passes them to `runApp`.
- **Expressions** take object literals: `{{t('cart.count', { n: items.length })}}`.
  A `}` right before the closing `}}` needs a space between.
- **Account links** written as `{{t('nav.orders')}}` are shown in the
  visitor's language.
- **Interaction.** An action may take bounded array inputs, `navigate_page`
  takes a `query`, and a mount block runs an action with `ctx.perform` and
  learns how it ended.
- **Validation.** A `repeat` on a block with no `children` is a warning
  (`BLOCK_REPEAT_INVALID`), and `pwf validate` reports what the build reports
  about `connections.json`.

## 5.0.0

Released 2026-12-18: the core packages as `v5.0.0` and `@pwfabric/cli` as
`cli@5.0.0`, on the npm public registry. The
package changelogs say what each package changes; the engine's
[`MIGRATION-5.md`](https://github.com/pwfabric/pwfabric/blob/main/MIGRATION-5.md)
and [Upgrading to 5](/upgrading-to-5) are the summary for a move from 4.x.

- **Identity.** A `pwpack.json` declares `"formatVersion": "1.3"` (or a later
  `1.x`) and `"runtime": "5"`; the runtime contract is `5.0`, and a pack of
  runtime 4 is refused (`RUNTIME_UNSUPPORTED`). Atoms sit under `atoms/`
  only; the rootless layout is an error.
- **Pins and trust.** A pinned pack builds only when its cached content
  matches its pin (`PACK_PIN_MISMATCH`, `PACK_PIN_UNHASHED`). A build
  operator narrows trust with `PWF_TRUSTED_PACKS` or
  `PWF_TRUSTED_PACKS_FILE`.
- **Events and lists.** Events are named `<namespace>:<name>`
  (`block:click`); `repeat` on any block, with `repeatEmpty` and
  `repeatLoading`, replaces the `repeater` block.
- **Blocks and capabilities.** A block may export `mount` (and `html` for
  its first frame) instead of a React component, and declares the events it
  emits in `definition.events`. A capability atom names a `namespace` and
  exports `helpers` and `actions` that an app calls.
- **Removed.** `@pwfabric/embed` (import `@pwfabric/runner/embed`) and
  `@pwfabric/authoring`; `@pwfabric/core/monitoring`, `NextImageAdapter` and
  the registry singletons.
- **The CLI.** `pwf create` stands a new app on the foundation that ships
  with `pwf`, `@pwpack/foundation` 4.1.3 (Apache-2.0): no sign-in, no
  network. The static first paint runs in an isolated sandbox.

## Stable releases

Every stable release on the releases page, newest first, with the date
GitHub shows for it (UTC). Prereleases are on the releases page only.

| Release | Published |
|---|---|
| [`cli@5.3.2`](https://github.com/pwfabric/pwfabric/releases/tag/cli%405.3.2) | 2026-12-25 |
| [`v5.3.2`](https://github.com/pwfabric/pwfabric/releases/tag/v5.3.2) | 2026-12-25 |
| [`cli@5.3.1`](https://github.com/pwfabric/pwfabric/releases/tag/cli%405.3.1) | 2026-12-24 |
| [`v5.3.1`](https://github.com/pwfabric/pwfabric/releases/tag/v5.3.1) | 2026-12-24 |
| [`cli@5.3.0`](https://github.com/pwfabric/pwfabric/releases/tag/cli%405.3.0) | 2026-12-23 |
| [`v5.3.0`](https://github.com/pwfabric/pwfabric/releases/tag/v5.3.0) | 2026-12-23 |
| [`cli@5.2.0`](https://github.com/pwfabric/pwfabric/releases/tag/cli%405.2.0) | 2026-12-21 |
| [`v5.2.0`](https://github.com/pwfabric/pwfabric/releases/tag/v5.2.0) | 2026-12-21 |
| [`cli@5.1.0`](https://github.com/pwfabric/pwfabric/releases/tag/cli%405.1.0) | 2026-12-19 |
| [`v5.1.0`](https://github.com/pwfabric/pwfabric/releases/tag/v5.1.0) | 2026-12-19 |
| [`cli@5.0.1`](https://github.com/pwfabric/pwfabric/releases/tag/cli%405.0.1) | 2026-12-18 |
| [`v5.0.1`](https://github.com/pwfabric/pwfabric/releases/tag/v5.0.1) | 2026-12-18 |
| [`cli@5.0.0`](https://github.com/pwfabric/pwfabric/releases/tag/cli%405.0.0) | 2026-12-18 |
| [`v5.0.0`](https://github.com/pwfabric/pwfabric/releases/tag/v5.0.0) | 2026-12-18 |
| [`cli@4.4.0`](https://github.com/pwfabric/pwfabric/releases/tag/cli%404.4.0) | 2026-12-14 |
| [`v4.4.0`](https://github.com/pwfabric/pwfabric/releases/tag/v4.4.0) | 2026-12-14 |
| [`v4.3.0`](https://github.com/pwfabric/pwfabric/releases/tag/v4.3.0) | 2026-12-13 |
| [`v4.2.0`](https://github.com/pwfabric/pwfabric/releases/tag/v4.2.0) | 2026-12-13 |
| [`v4.1.1`](https://github.com/pwfabric/pwfabric/releases/tag/v4.1.1) | 2026-12-13 |
| [`v4.1.0`](https://github.com/pwfabric/pwfabric/releases/tag/v4.1.0) | 2026-12-13 |
| [`v4.0.0`](https://github.com/pwfabric/pwfabric/releases/tag/v4.0.0) | 2026-12-12 |
| [`v3.15.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.15.0) | 2026-12-08 |
| [`v3.14.3`](https://github.com/pwfabric/pwfabric/releases/tag/v3.14.3) | 2026-12-08 |
| [`v3.14.2`](https://github.com/pwfabric/pwfabric/releases/tag/v3.14.2) | 2026-12-07 |
| [`v3.14.1`](https://github.com/pwfabric/pwfabric/releases/tag/v3.14.1) | 2026-12-07 |
| [`v3.14.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.14.0) | 2026-12-07 |
| [`v3.13.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.13.0) | 2026-12-06 |
| [`v3.12.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.12.0) | 2026-12-04 |
| [`v3.11.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.11.0) | 2026-12-01 |
| [`v3.10.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.10.0) | 2026-11-30 |
| [`v3.9.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.9.0) | 2026-11-29 |
| [`v3.8.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.8.0) | 2026-11-28 |
| [`v3.7.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.7.0) | 2026-11-28 |
| [`v3.6.1`](https://github.com/pwfabric/pwfabric/releases/tag/v3.6.1) | 2026-11-27 |
| [`v3.6.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.6.0) | 2026-11-24 |
| [`v3.5.1`](https://github.com/pwfabric/pwfabric/releases/tag/v3.5.1) | 2026-11-23 |
| [`v3.5.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.5.0) | 2026-11-22 |
| [`v3.4.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.4.0) | 2026-11-20 |
| [`v3.3.1`](https://github.com/pwfabric/pwfabric/releases/tag/v3.3.1) | 2026-11-20 |
| [`v3.3.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.3.0) | 2026-11-20 |
| [`v3.2.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.2.0) | 2026-11-20 |
| [`v3.1.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.1.0) | 2026-11-19 |
| [`v3.0.1`](https://github.com/pwfabric/pwfabric/releases/tag/v3.0.1) | 2026-11-18 |
| [`v3.0.0`](https://github.com/pwfabric/pwfabric/releases/tag/v3.0.0) | 2026-11-18 |
| [`v2.2.0`](https://github.com/pwfabric/pwfabric/releases/tag/v2.2.0) | 2026-11-17 |
| [`v2.1.0`](https://github.com/pwfabric/pwfabric/releases/tag/v2.1.0) | 2026-11-17 |
| [`v2.0.0`](https://github.com/pwfabric/pwfabric/releases/tag/v2.0.0) | 2026-11-16 |
| [`v1.2.0`](https://github.com/pwfabric/pwfabric/releases/tag/v1.2.0) | 2026-11-09 |
| [`v1.1.0`](https://github.com/pwfabric/pwfabric/releases/tag/v1.1.0) | 2026-10-19 |
| [`v1.0.0`](https://github.com/pwfabric/pwfabric/releases/tag/v1.0.0) | 2026-10-11 |
