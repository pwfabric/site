---
title: Data and receipts
description: What a self-hosted pwapp puts on the wire when it has data — the source model the runtime expects, the exact endpoints it calls, the request and response shapes, and what your host must therefore serve or proxy.
updated: 2026-12-31
---

# Data and receipts

A static pwapp makes no network call beyond fetching its own files. The moment
a page declares a data source — a list, a table, a form — the runtime fetches
over HTTP. This page is written from the engine source and says, per call:
where the base URL comes from, which method and path are used, what auth is
attached, and what the response must look like.

## Three transports, one contract

| A source that… | Goes through | Talks to |
|---|---|---|
| reads or writes the app's own records | `DataService` (`kind: 'rest'`) | the app's record API base — whichever server implements this protocol |
| is bound to a connection (`connector: …`) | a **declared engine** on `HttpEntityConnector` | the host named in the declaration (your API) |
| has no address (`kind: 'entity'`, no facade) | nothing — renders `fallback` or an empty list | nobody |

There is one HTTP transport (`HttpEntityConnector`); every engine is a
layer of declared facts on top of it, never a second `fetch` body.

Source: `packages/runtime/src/data/manager.ts`,
`packages/runtime/src/entity/http-connector.ts`.

## The data model the runtime reads

Data lives in a page's **receipt**, inside two capability entries:

- `platform/persistence` → `config.dataSources[]` (reads) and `config.initialState`.
- `platform/entities` → `config.formBindings[]` (writes: `{ formId, sourceId }`).

A data source is JSON with these fields (`dataSourceSchema`):

| Field | Meaning |
|---|---|
| `id` | key in the binding context — `{{products}}` |
| `kind` | `rest` · `static` · `state` · `entity` |
| `endpoint`, `method` | `rest` only; `method` is `GET` unless stated. `{{state.x}}` in the endpoint is resolved first |
| `returns` | the property holding the list (`data`), dotted paths allowed; absent when the body **is** the array. A named path that is missing throws |
| `authProviderRef` | a **name** the host answers with a live token; never a value |
| `query` | `{ filter, sort, pagination }` — for a `rest` source, applied **client-side after** the fetch and never sent; a read through the entity connector sends it as list parameters (see the endpoint table) |
| `entityType`, `connector` | `entity` only — which collection, and which declared connection serves it |
| `recordId` | `rest` or `entity`: read **one record** by this id and bind that record, not a list ([below](#one-record-by-id); since 5.3.0) |
| `fallback` | bound as the data when the source cannot be served; `__errors.<id>` stays set |

The query language is `filter: { field, operator, value, and?, or? }` with
operators `eq neq gt gte lt lte in contains startsWith`, `sort: [{ field,
direction }]`, `pagination: { offset, limit }`. It is applied by
`applyEntityQuery` on whatever rows came back — so a self-host API does not
need to implement filtering at all; it only needs to return the rows. Since
5.3.0 `eq null` keeps the rows whose field is `null`, absent or `""`, and
`neq null` the others (it kept every row); an empty value (`""` or absent) is
still no condition, so a select's "All" choice is kept as `""`.

Source: `packages/contracts/src/fabric/surface-schema.ts` (`dataSourceSchema`),
`packages/runtime/src/entity/types.ts`,
`packages/runtime/src/entity/apply-query.ts`.

## One record by id

Since 5.3.0 a detail page, a confirmation or a shared link reads its record
with `recordId` on the source:

```json
{ "id": "booking", "kind": "entity", "entityType": "Booking", "recordId": "{{state.id}}" }
```

- A `rest` source asks `GET <endpoint>/<id>`, and an own-records `entity`
  source `GET <appApiBase>/records/<entityType>/<id>`. The id is sent as one
  path segment, percent-encoded once, so `../x` never leaves the collection.
  No list parameters are sent.
- The source binds the record **object**: `{{booking.name}}`, not a list of
  one.
- An id that resolves to nothing (`""`, `null`, absent), or that is `.` or
  `..`, leaves the source idle: no request, no error, and not "not found".
- A `404` is the source's not-found state (`{{__notFound.booking}}`; under
  `notFoundWhenEmpty` the page is not found). A `401` is "unauthenticated".
- The server answers one record by the **`view`** grant, not `list`: a rule
  `{ "subject": "public", "model": "Booking", "rule": "view" }` lets anyone
  who holds an id read that record without listing the collection.
- A `write` with no `id` to such a source updates or deletes the record the
  source holds, once it has loaded and is still the one the address names;
  while it loads, or after the address moved on, the write is refused.

`pwf validate` reports `recordId` beside `query`, `aggregate` or
`serverQuery`, or on a `static` or `state` source (`SOURCE_RECORD_ID_INVALID`,
an error); rules that name the type but grant nobody `view`
(`ACCESS_VIEW_MISSING`, an error); and a list that asks for one row by
`id eq …`, which needs `list` where `recordId` needs `view`
(`SOURCE_RECORD_ID_SUGGESTED`, a note). The rules are data-protocol §2.2.1 of
the [specification](/specification).

Source: `packages/contracts/src/fabric/surface-schema.schema.ts`
(`recordId`), `packages/runtime/src/data/manager.ts`,
`packages/runtime/src/entity/http-connector.ts`.

## What a receipt is

A receipt is the per-page render input: `pwpack/surfaces/<pageKey>.receipt.json`,
shaped `{ title?, blocks[], appearance?, capabilities[] }`. It is a
**design-time artifact**: the build writes one per page, with entity sources
already rewritten into REST sources when the app has a record API (next
section) and form bindings derived from the plan. The runner fetches it per
route with plain `fetch()` and hands it to the renderer; nothing at runtime
generates, validates or posts a receipt back.

The only runtime request that mentions a receipt is the file fetch itself. A
host that gates an app's pages MAY also gate the files: refuse
`*.receipt.json` with `401 SIGN_IN_REQUIRED` unless the request carries
`x-app-session` (or a bearer) that its session endpoint accepts. The runner
sends `x-app-session` on receipt fetches for that reason. On a plain static
host that gate does not exist: a receipt is a file, served like any other.

Source: `packages/runner/src/types.ts` (`SurfaceReceipt`),
`packages/runner/src/helpers.ts` (`fetchJson`),
`packages/runner/src/run-app.ts` (`route()`).

## Where the base URL comes from

There is no `apiBaseUrl` option on `runApp()`. The base is frozen into the
bundle when the app is built and recovered from it at runtime:

1. The build is given the app's record API base, `<appApiBase>`: one URL under
   which the server answers the endpoint table below for this app.
2. The build rewrites every `kind: 'entity'` source with no `connector`
   into `{ kind: 'rest', endpoint: '<appApiBase>/records/<entityType>', method: 'GET', authProviderRef: '<appApiBase>', returns: 'data' }`,
   and adds one such source per type the plan says the page reads.
3. `auth.json` writes the app door as addresses — `loginUrl = <appApiBase>/login`,
   `registerUrl`, `logoutUrl`, `sessionUrl` for a password door; `startUrl`,
   `gatewaySessionUrl`, `gatewayLogoutUrl` for a provider door — and MAY state
   the base itself as `apiBase`. `pwf dev` always states it.
4. The runner derives `ownApiBase` the same way for every sign-in method:
   `apiBase` when present, else the first door address that ends in its route
   with that route removed (`loginUrl` − `/login`, `registerUrl` − `/register`,
   `sessionUrl` − `/session`, `logoutUrl` − `/logout`, `startUrl` −
   `/_auth/start`, `gatewaySessionUrl` − `/_auth/session`, `gatewayLogoutUrl` −
   `/_auth/logout`). A gateway on the app's own origin (`/_auth/start`) leaves
   no base to read, so such a host states `apiBase`.
5. `getAccessToken(ref)` answers **only** when `ref` names `ownApiBase` (equal
   as written, or once both are resolved against the page), with the app
   session token — whichever door it came from, password or provider — else
   the PKCE bridge token, else `null`. A ref that is not the app's own door
   gets nothing, so a token never reaches a third party.

**Host API contract: whenever the runner holds a session, every data request
to the app's own API carries `Authorization: Bearer <token>`.** A host whose
records are gated must therefore make the receipts' `authProviderRef` equal
the base `auth.json` names (state `apiBase` when its door addresses do not end
in the base).

Consequence for a self-host: the addresses are in `pwpack/surfaces/*.receipt.json`
(`endpoint`, `authProviderRef`) and `pwpack/auth.json` (`apiBase` and the door
addresses). To point the app at a different API you edit those strings; they
must stay equal or no token is attached. An app with **no** `auth.json` has no `ownApiBase` and every request
goes out anonymous.

Requests carry `Content-Type: application/json`, the source's `headers`, and
`Authorization: Bearer <token>` when a ref resolves. `credentials` is `'include'`
only if `DataServiceConfig.platformApiOrigin` matches the URL's origin; the
runner never sets that field, so a pwapp sends `credentials: 'omit'` —
cookies are never used on this path.

Source: `packages/runner/src/api-base.ts` (`ownApiBaseOf`, `isOwnApiRef`),
`packages/runner/src/run-app.ts` (`dataServiceConfig.getAccessToken`),
`packages/runtime/src/data/manager.ts` (`fetchRest`, `isPlatformOrigin`).

## The endpoint table

Base: `<appApiBase>`, any URL the server chooses (for example
`https://api.example.com/apps/:appId`). The server resolves the **visitor**
from `x-app-session` or `Authorization: Bearer`. A bad token is `401 SESSION_INVALID`
(or `401 INVALID_TOKEN` for an external issuer). No token is allowed unless the
app's identity says `required: true`, in which case the answer is
`401 { error: { code: 'SIGN_IN_REQUIRED', topology, methods?, issuer? } }`.

| Method | Path | Auth | Body | 2xx response |
|---|---|---|---|---|
| GET | `/records/:entityType?limit&offset&sort&filter&include` | visitor (optional unless required) | — | `{ data: Record[], meta: { total, scope, timestamp } }` |
| GET | `/records/:entityType/count[?filter=]` | visitor | — | `{ data: { fn: "count", value, count } }` |
| GET | `/records/:entityType/aggregate?fn=count\|sum\|avg&field=&filter=` | visitor | — | `{ data: { fn, field?, value, count } }` |
| GET | `/records/:entityType/:id` | visitor | — | `{ data: Record }` |
| POST | `/records/:entityType` | visitor | `{ …fields }` — the record itself; a lone `{ data: { …fields } }` is unwrapped | `201 { data: Record }` |
| PATCH | `/records/:entityType/:id` | visitor | `{ …partial }` — same rule as POST | `{ data: Record }` |
| DELETE | `/records/:entityType/:id` | visitor | — | `{ data: { id, deleted: true } }` |
| POST | `/login` | none (5/min) | `{ email, password }` | `{ data: { id, principalId, projectId, expiresAt, token, principal } }` |
| POST | `/register` | none (5/min) | `{ email, password, displayName? }` | `201`, same shape |
| POST | `/logout` | `x-app-session` | — | `{ data: { signedOut: true } }` |
| GET | `/session` | visitor | — | `{ data: { principal: AppPrincipal \| null } }` |

Who may call each route is the app's access rules (`auth.json` `access`). As
`pwf dev`'s host and `@pwfabric/cli/host` enforce them:

- An app that declares no rule leaves every model open. Once it declares any
  rule, a model **no rule names is closed** — nobody was granted it, so a
  collection that only a receipt reads must be named to be read.
- A caller whose only grant on a model is **`count`** gets the plain,
  unfiltered `GET /records/:type/count` over every row. A filtered count or
  any `/aggregate` needs `list` and runs over the rows `list` reaches: a filter
  or a sum would otherwise read field values out of rows the caller may not
  see, one number at a time.
- **`aggregate`** is an access verb of its own: every count, sum, average and
  `groupBy` over every record, and never a record (likes per item, votes per
  option, without the list of who voted). A rule states
  `aggregate: { fields: [...], minGroup? }`. A grant of `aggregate` alone,
  with no `list` of every record, counts only by the fields the rule lists: a
  `groupBy`, a summed `field` or a `filter` field outside them, and any `search`,
  is refused `403 FORBIDDEN`; with `minGroup` above 1 a filter is limited to one
  `eq` on a listed field; groups smaller than `minGroup` are left out. A field
  that names a person (`isIdentityField`) is never allowed, listed or not. With
  no `aggregate.fields` the grant answers the plain total only. A caller who may
  list every record keeps every query. `pwf validate` reports a rule that lists
  an undeclared field or a bad `minGroup` (`APP_ACCESS_AGGREGATE`).
- The record list takes `search` (free text: every word in some text field), and
  a data source's `aggregate.groupBy` answers one `{ key, value, count }` per
  value, bound as `groups`.

Both are stricter than format 1.0 of the definitions spec requires (there, a
model no rule names is open and `count` covers `count`/`aggregate` over every
row); a server MAY be stricter than the rules, never more open.

**Name every model.** A host that publishes apps can be stricter still: an
app with no `access` block serves its pages and no records, and a model no
rule names is closed. `pwf dev` keeps an app with no rule at all open, so
`pwf validate` (and `pwf pack`) report every declared model that no rule names
as an error, `ACCESS_RULE_MISSING` — with no `access` block, that is every
model. Public data needs an explicit rule:

```json
{ "access": { "roles": [], "rules": [
  { "subject": "public", "model": "Product", "rule": "read" },
  { "subject": "member", "model": "Order",   "rule": "create, read own" }
] } }
```

`Record` is `{ id, entityType, …fields, createdAt, updatedAt }` — the stored
fields are spread to the top level. `limit` is clamped to 1–500 (default 100);
`offset` ≥ 0; ordering is `updatedAt` descending unless `sort` says otherwise.
The client sends `limit`, `offset`, `sort=<field>:<asc|desc>,…` and
`filter=<json>` (the query-language filter object); a server should apply
`filter`, then `sort`, then cut the page, and may ignore `include`.
`meta.total` is the number of records **matching** the request — after
`filter`, before `offset`/`limit` — because the runtime computes "there is
more" as `total > offset + data.length`. Create, read and update answer
`{ data: Record }`; read a created record's id from `data.id`.
`scope` is `project` or, for a
collection the app's entity definitions mark per-visitor, `owner` — an
owner-scoped read with no visitor matches nothing. Errors are
`{ error: { code, message } }` with `400 INVALID_BODY` / `VALIDATION_FAILED`,
`403 FORBIDDEN`, `404 NOT_FOUND` / `PROJECT_NOT_FOUND`. A server should
validate a POST body against the app's entity definition. How long a session
lives is the server's choice; store only a hash of the token.

CORS: the server must allow `Authorization`, `Content-Type` and
`X-App-Session` from every origin the app is served from. A pwapp served from
an origin outside that list is refused at preflight.

## Worked example — a list read and a form write

A built catalog page carries this source:

```json
{ "id": "Product", "kind": "rest", "method": "GET",
  "endpoint": "https://api.example.com/apps/demo/records/Product",
  "authProviderRef": "https://api.example.com/apps/demo",
  "returns": "data" }
```

The runtime sends, for a signed-in visitor:

```http
GET /apps/demo/records/Product HTTP/1.1
Host: api.example.com
Content-Type: application/json
Authorization: Bearer 8f3c…   ← the x-app-session token, as a bearer
```

and the server answers (row fields spread; `data` plucked by `returns`):

```json
{ "data": [ { "id": "3b1e…", "entityType": "Product", "name": "Pear", "price": 4.5,
              "createdAt": "2026-09-15T09:12:03.000Z", "updatedAt": "2026-09-15T09:12:03.000Z" } ],
  "meta": { "total": 1, "scope": "project", "timestamp": "2026-09-16T08:00:00.000Z" } }
```

`{{Product}}` now binds to the array. A form bound with
`formBindings: [{ formId: "form-1", sourceId: "Product" }]` submits through the
same source with `method: 'POST'` and the form values **as they are** as the
JSON body (`JSON.stringify(values)`), then emits `refreshAll` so the list
re-reads. That is the engine's write contract everywhere — the form bridge and
`HttpEntityConnector.create()` both send the record itself — and a server
should read it that way. It may also unwrap a lone `{ data: { … } }`, because the
response envelope is `{ data }` and some callers mirror it; a record whose only
field is named `data` and holds an object is read as that envelope, which no
entity definition today has. A self-host implementing the write side should
accept the record itself and may accept the mirrored envelope.

Source: `packages/runtime/src/render/BehaviorSurfaceProvider.tsx` (`writer`),
`packages/runtime/src/entity/http-connector.ts` (`create`, `request`).

### A write action: its verb, its address and files

A page's `write` action (`{ "type": "write", "sourceId", "op", "id",
"values" }`) writes through a source the same way. Over HTTP (an `entity` source writes
through its store), two of its members change where the request goes.

**`values`** are the fields a `create` or an `update` sends. Since 5.3.0 a
`write` in a form's `onSubmitAction` that writes no `values` sends the fields
the form submits (written `values` win); before, a create posted `{}` and an
update sent `PATCH {}`. Anywhere else (a button's `action`, a behaviour) a
`create` or `update` without `values` is an error, `WRITE_VALUES_MISSING`.

**`onSuccess` and `onError`** list page actions run once the write has
succeeded, or (since 5.3.0) once it has failed. Both read the write's
`statusKeys` as just set: `{{state.reason}}` in `onError` is why this write
failed. A `write` or an `auth:*` action in either is not run
(`ON_SUCCESS_NOT_RUN`). In an action list, each `write` is awaited before the
next action starts, and the list stops at the first write that fails.

**`method`** (`POST`, `PUT`, `PATCH` or `DELETE`) replaces the verb the
`op` implies, and **`path`** goes under the source's endpoint, as
`<endpoint>[/<id>]/<path>`. The request never leaves the source's address: a
`..` segment or a host in `path` is refused. `POST <endpoint>/<id>/answer`
is:

```json
{ "type": "write", "sourceId": "Question", "op": "update", "id": "{{item.id}}", "method": "POST", "path": "answer" }
```

**Files.** A rest write, or a bound form, whose values carry a `File` is sent
as `multipart/form-data`: each file under its field's name (a list repeats
the name), the other values as text. `statusKeys.progress` (of the write
action, or of the form binding) follows the upload from 0 to 100 and returns
to 0 when the write fails. Since 5.5.0 it also follows the files a declared
connector stores, over all of them. A source that names an `entityType` or sets
`serverQuery` is a record store and refuses a file, naming the field.

**Stopping an upload** (since 5.5.0). The page action
`{ "type": "cancelWrite", "sourceId": "…" }` stops a `write` action to that
source while its files are still being sent. The record is not written, and the
write is neither a success nor a failure: its `reason` is `cancelled`, and
neither `onSuccess` nor `onError` runs. It does nothing to a write without
files, or to one sent as `multipart/form-data`.

**Files straight to storage** (since 5.0.1). With `upload` on the source, a
file does not pass through your server:

```json
{ "id": "releases", "kind": "rest", "endpoint": "/api/releases",
  "upload": { "path": "uploads", "origins": ["https://files.example.com"] } }
```

For each file the runtime sends `POST <endpoint>/<path>` with
`{ name, size, type }`, and your API answers `{ url, value, headers? }`. The
bytes go to `url` as a `PUT` with those headers and without the visitor's
token; then the record is written as JSON with `value` in the file's place.
`url` must be on the page's own origin or one of `origins`.

Your API decides: check who asks, the size and the type before you sign, sign
one object for a short time, and check the stored object before you accept the
record. The storage's CORS rules must allow `PUT` and the signed headers from
the app's origin.

A source that only a `write` action names (no form binding reads it) is
write-only: it is not fetched at load or after a write. A rest source whose
address has no host sends the page's own cookies (`credentials:
"same-origin"`), so an HttpOnly session cookie of the page's own server
reaches it; every other origin gets none. A refusal `{ "error": "text" }`
keeps its text for the page; `{ "error": { "code", "message" } }` is read as
before.

Source: `packages/contracts/src/fabric/surface-schema.schema.ts` (the
`write` action), `packages/runtime/src/render/source-writer.ts`,
`packages/runtime/src/data/manager.ts`.

## Sources bound to a connection — declared engines

A source with `connector: '<name>'` is served by the connection of that name in
`pwpack/connections.json`, whose engine arrives as **data** in
`engines/manifest.json` (`{ connection, atomId, kind, engine }`; a bundled
engine carries `moduleUrl` + `integrity` instead). The declaration is facts,
no code; the core of it:

```json
{ "host": "{baseUrl}", "path": "/{entityType}", "params": { "format": "json" },
  "auth": { "type": "bearer" },
  "read": { "items": "data", "id": "id", "flatten": "*" },
  "write": { "bodyWrap": "data" },
  "transforms": [ { "field": "price", "use": "numeric-string" } ] }
```

`{name}` placeholders are filled from the connection's `config` strings; the
scheme is stripped and `https://` prepended. One exception, for development:
an explicit `http://` is kept when the host is loopback (`localhost`,
`127.0.0.1`, `[::1]`, `*.localhost`). An `http://` host anywhere else is
treated like one with no scheme: the request goes to `https://`, never over
plain HTTP.
Reads are `GET https://<host><path>?<params>`
with **no** surface query parameters (the query is applied client-side);
`read.items` names the array, `read.id` the id, `flatten: "*"` means the item
is the row. Creates `POST` the row (wrapped in `bodyWrap` if set); deletes
`DELETE …/<id>`; `update` is refused unless the declaration states
`write.update` (below). Auth `bearer` attaches the app's live
token; `none` sends no header. A `GET`, `HEAD`, `PUT` or `DELETE` is retried
on `408 429 500 502 503 504` three times with backoff; a `POST` or a `PATCH`
is sent once (since 5.3.0: a create that met a 5xx was sent up to four times
and stored up to four records). 30 s timeout. These requests go to the declared host, never to
the app's own record API. The facade is built only when the app has a live external-issuer (PKCE) sign-in **or** some
engine declares `auth.type: 'none'`; otherwise those panels draw `fallback`.

Source: `packages/contracts/src/fabric/atom.ts` (`engineDeclarationSchema`),
`packages/runtime/src/connectors/declared-connector.ts`,
`packages/runtime/src/entity/http-connector.ts`,
`packages/runner/src/entity-facade.ts`, `run-app.ts` (`needsNoIdentity`).

### What a declaration can state

An engine names no API of its own: everything one API needs is stated as data
in `engineDeclarationSchema`.

- **`read`** names its records with exactly one of `items` (a list) and `item`
  (one object: `"user"`, or `"$"` for the whole response). A single object that
  carries no id is the record `id: "item"`; nothing at the path is no record,
  and a list there is an error that names the fix. `rename` reads a row key
  along path segments, for a key that holds dots or an `@`.
- **`write.update`** (`method` `PATCH` or `PUT`, a `path` below the collection
  naming `{id}`, its own `bodyWrap`) lets the engine update; a `204` answers an
  update as success.
- **`query`** states how a filter (dialect `odata` or `params`, with its
  operators, booleans and numeric form), a sort, a limit, an offset and a search
  are put to the API, how fields are named (`field`, `fieldMap`, `select`), fixed
  `headers`, `nonIndexed` columns, `recordKey` (a filter on the record's address
  reads that one record) and the API's next-page link, followed up to `maxPages`
  and on the declared host only. What is not mapped is applied in the browser,
  with a development warning.
- **`search`** is a POST search: `path`, a JSON `body` template, `items`, `map`,
  `more`, `pageSize`, `maxPages` and an `args` allow-list. The text, or a JSON
  object limited to that allow-list, is bound into the body; an empty text sends
  nothing.
- **`enrich`** names fields only a read per row returns, optionally batched.
- **`media`** fetches pictures with the connection's token and binds a `blob:`
  or `data:` URL; the token goes only to the declared host. `fields`, `via`,
  `derived` pictures addressed by the row's key, `hosts`, `extensions`, `rebase`,
  `maxBytes`, `jsonFields` and `lazy` are declared. `media.downloadUrl` reads a
  signed, CORS-enabled address looked up at `via` and read at `path`, with an
  optional smaller `thumbnail` rendition (`size`, `via`, `path`) that falls back
  to the whole file. An address the API answers under its own base path is
  fetched with the token (since 5.6.0), and a picture whose signed address is
  refused is read with the token instead: at `thumbnail.content`, a path with
  `{size}` that answers the smaller picture itself, else at `media.via`. Microsoft
  stops signing the addresses of SharePoint and OneDrive files on 1 April 2027;
  a connector for them should name `thumbnail.content` before that day. A derived address stays under the connection's origin and
  the template's fixed prefix. `media.hosts` join the page's `connect-src`.
  With `fileAddress` (since 5.5.0) each entry of a `jsonFields` list also carries
  `address`, the file's own address, and a `thumbnail` when it is no picture.
- **`write.upload`** stores files per entity type (`paths`), with an address
  `query`, the `response` keys that say what was stored, and `pictureValue`, the
  JSON a picture column receives. `maxBytesByType` (since 5.5.0) lets one entity
  type take larger files than `maxBytes`.
- **`transforms`** change a value as it is read; `json-url` builds an address
  from a JSON value: `{ "field": "Icon", "use": "json-url", "parts": ["serverUrl", "serverRelativeUrl"] }`,
  where `parts` names the origin member and the path member.

**Downloads.** A declared engine fetches a file for the page: `GET` on the
declared host with the connection's own bearer token, saved under the name the
`Content-Disposition` header gives, else the path's. The surface action
`download` (`connection`, `path`, optional `filename`, `loadingKey`,
`errorKey`; also accepted in a write's `onSuccess`) calls it. A path that
leaves the host, or an absolute address, is refused before any request, and a
failure goes to `errorKey`.

**Several connections for one entity type.** A source names its connection. The
first connection to bind a type holds the plain id, and each later one
`<connection>::<type>`. A connection name declared twice is refused.

**Tokens and bases.** A connection may name its `resource`; its token is
the one for that resource ([Visitor sign-in](/self-host/session)). A `rest`
source needs no `authProviderRef` under a declared base: the app's own
`auth.json` `apiBase`, or a connection's `resource` that is an absolute
address, carries the visitor's token for every request under it. Requests that
meet a `429` or `503` honour `Retry-After` (at most 30 s, three tries) when
they are retried at all.
A failed write dispatches `pw-write-failed` on the page, with a retry.

## Thin vs fat

The runner always renders in **fat** mode: the receipt is inline, blocks come
from `blocks/manifest.json`, and no API is needed to draw the page; the data
calls above are the only ones it makes. If a receipt declares
`platform/entities` and no facade was built, fat mode supplies an **offline**
in-memory facade — `kind: 'entity'` sources and their writes work for the life
of the tab and vanish on reload. **Thin** mode is a different path of the
renderer (`PWFabric.render(target, { surfaceId }, { apiBaseUrl })`) that fetches
`GET {apiBaseUrl}/api/surfaces/:id/published` or `/api/surfaces/by-slug/:tenant/:slug`
and needs a server that publishes surfaces at those paths; a pwapp never uses it.

The renderer is the runner's own (`@pwfabric/runner/embed`, built as
`assets/embed.<hash>.js`); 5.0 removed the separate `@pwfabric/embed` package.

Source: `packages/runner/src/embed/index.ts`, `…/embed/fat.ts`,
`…/embed/capabilities-stub.ts`, `…/embed/thin.ts`;
`packages/runner/src/mount-app.ts` (`mode: 'fat'`).

## What your host must provide

**Static only** — nothing beyond the files.

**Data** — implement the table above under one base, and make sure that base
is what `endpoint`/`authProviderRef` in every receipt and the URLs in
`auth.json` say (build the app against it, or rewrite those strings in the
built files). Your page origin must be in the server's CORS allow list, and
the app's identity declaration decides whether anonymous reads are answered.
Minimum for read-only apps: `GET /records/:type`
returning `{ data: Record[] }` with permissive CORS on `Authorization` and
`Content-Type`. For sign-in-gated apps, also `POST /login` returning
`{ data: { token, expiresAt, … } }` and honour `Authorization: Bearer` on reads.
Filtering, sorting and pagination beyond `limit`/`offset` are optional — the
runtime applies the declared query itself.

**Developing locally** — `pwf dev` serves the app's records from memory and
seeds each collection from `app/data/<Entity>.json`, shaped
`{ "data": [ records ] }`. The seed files are a development convention only;
a published app does not carry them as its records. An entity declared with
`"scope": "owner"` (draft) is kept per visitor.

**External issuer** — an external-issuer `auth.json` carries no door address
to read a base from. State `apiBase` in it (`pwf dev` does) and the runner sends
the issuer's token on the app's own record requests; without it, those
requests go out anonymous (session-protocol §9), so serve those records without
a gate or read them through a connection whose engine uses the issuer's token.

**Building blocks** — the pieces `pwf dev`'s host is made of are a public
entry, `@pwfabric/cli/host` (Node): `accessOf` and `parseRule` (the access
evaluator), `RecordStore` (in-memory records that enforce the rules and throw
`HostError { status, code }`), `rewriteEntitySources` (a receipt's entity
sources rewritten to `<base>/records/…` with `authProviderRef: <base>`),
`authAddresses` (the envelope `auth.json` for a declaration, pointed at
`<base>`, `apiBase` included), `readAuth`, `readEntities`, `readSeed`, and
`createLocalHost` itself, with their types. `pwf dev` imports the same entry.
