---
title: Upgrading to 4
description: What changes for an app, a block and a host moving to PWFabric 4.0, 4.1 and on to 4.4 — sign-in methods and providers, the declared door scope, per-resource tokens, the runtime contract, the packages, security fixes and what is new.
updated: 2026-12-14
---

# Upgrading to 4

This page covers 4.0 and, at the end, the short steps from 4.0 to 4.1
([4.0 to 4.1](#40-to-41)) and from 4.1 to 4.4 ([4.1 to 4.4](#41-to-44)). Coming
from 3.x straight to 4.4: read all three, and note that 4.1 removes the
`google` and `github` methods that 4.0 still kept.

4.0 makes sign-in say what it is. The engine no longer names one vendor's
account or one vendor's API; an outside identity provider is an OIDC issuer the
app declares, and an outside API is a connection that declares its engine. In
4.0 an app that signs in with `password`, `google` or `github`, and reads only
its own records, needs no change (4.1 changes `google` and `github`: see the
end of the page). The rest of this section is what 4.0 changes.

Packs must accept engine 4.x: a pack's `engines` range is checked against the
engine, so move to the pack releases that declare it, and an app's own
`pwpack.json` `engines` range includes 4.x (`>=4.0 <5`).

## 1. Sign-in methods

`IDENTITY_METHODS` is `password | google | github`. `microsoft` and `phiwebs`
are gone, from the contract, from `pwf dev`'s local host, from the sign-in
gate (`gate.provider.microsoft` and `gate.provider.phiwebs` are removed
messages) and from `IdentityConnection.tenant`. A project that lists one of
them no longer parses, and `pwf validate` refuses an `auth.json` that names it.

Declare that sign-in as an external OIDC issuer instead. The issuer's address
carries any tenant:

```json
{
  "topology": "external",
  "issuer": { "issuer": "https://login.example.com/tenant-id/v2.0", "clientId": "…", "scopes": ["openid", "profile", "email"] }
}
```

Or use `password` (the app's own accounts), or a provider.

## 2. The door scope is declared

The runner no longer asks for `<audience>/.default`. An `auth.json` that
declares `audience` for a gateway that gates receipts adds `doorScope` beside
it:

```json
{ "audience": "api://my-api", "doorScope": "api://my-api/.default" }
```

Without `doorScope`, `getDoorToken()` answers undefined. `pwf dev`'s stand-in
issuer redeems a door token only for the declared `doorScope`.

## 3. One token per resource

`auth.json` `issuer` takes `resource` (RFC 8707), `apiBase`, `refresh`,
`authorizeUrl` and `tokenUrl`; a connection in `connections.json` takes its own
`resource`. The runner keeps one access token per resource.

The host token seam `window.__pwfabric_getToken` is now called with the
resource the caller asked for, else `auth.json` `resource`, else `undefined`.
A host that answered only one fixed address answers `undefined` for the rest, or
reads `auth.json` `resource`. See [Visitor sign-in](/self-host/session).

## 4. Removed

- `@pwfabric/runtime/graph` and `createGraphResolver`. Read that API through a
  connector that declares its engine (`host`, `path`, `read`, `query`, `media`);
  no code of yours is needed.
- `MsalAuthProvider` and the provider type `'msal'`. Use `OAuth2PkceAuthProvider`
  (`type: 'oauth2'`) against the issuer's endpoints, or the runner's auth bridge.
- The value transform `hosted-file-url`. Use
  `{ "field": "Icon", "use": "json-url", "parts": ["serverUrl", "serverRelativeUrl"] }`,
  where `parts` names the origin member and the path member.
- `isScopeToken`, `readScopeList` and `ScopeListReading` from `@pwfabric/core`.
  A host that read scope lists keeps its own few lines.
- A block id with the word `altbilgi` is no longer taken for a footer; name it
  `footer`.

## New in 4.0

Nothing here needs a change.

- **Hosted apps.** `mountApp` puts an app into an element of a page that is not
  its own; the app library lists and opens app folders; `pwf build --out-app`
  writes the folder (`app.json` and `pwpack/`). See
  [Mounting apps into a page](/self-host#mounting-apps-into-a-page) and
  [`pwf build`](/cli#pwf-build).
- **External issuers.** `pwf build` writes the envelope `auth.json` of an app
  whose `auth.json` is `topology: "external"`, and `pwf dev --issuer declared`
  signs in at the declared issuer. See [`pwf dev`](/cli#pwf-dev).
- **Connectors.** A declared engine reads one object (`read.item`), updates
  (`write.update`), maps a filter, sort and search to the API (`query`,
  `search`), fetches pictures and signed downloads with thumbnails (`media`),
  uploads files (`write.upload`), and two connections can serve one entity
  type. The surface action `download` saves a file fetched through a
  connection. See [Data and receipts](/self-host/data#what-a-declaration-can-state).
- **Access.** The `aggregate` verb counts without ever returning a record.
- **Checks.** `pwf validate` warns `AUTH_NO_WAY_IN` (sign-in required, no way
  in) and `REGISTRATION_UNSTATED` (a password door that does not say who may
  register). `pwf check --hydration` reports an app that requires sign-in as
  skipped, not as a pass.

## 4.0 to 4.1

4.1.0 is on the npm public registry again (3.15.0 and 4.0.0 were on GitHub
Packages only), so installing needs no token: remove the two
`@pwfabric:registry` and `_authToken` lines you added to `.npmrc` for 4.0. The
engine is `4.1.0`; packs that accept 4.x keep working. What changes:

**Sign-in providers.** `auth.json` `methods` is `password` only. `google` and
`github` are no longer methods, and `ProjectIdentity.connections` is gone; the
engine names no provider. A third-party sign-in is a **provider** in
`providers`, with its own addresses. Replace `"methods": ["password", "google"]`
with `"methods": ["password"]` and declare it (the address and client id come
from the provider's own registration; `https://id.example` stands for it):

```json
{
  "providers": [
    { "id": "google", "label": "Google", "kind": "oidc", "issuer": "https://id.example",
      "clientId": "<client id>", "scopes": ["openid", "email", "profile"], "clientType": "confidential" }
  ]
}
```

`clientType: "confidential"` when the registration has a secret (it is stored
on the host, never in the file); `"public"` (the default) when it has none, and
the code is redeemed with PKCE. `connections.google.clientId` is `clientId`.
Plain OAuth 2.0 (GitHub is one) takes `kind: "oauth2"` with `authorizeUrl`,
`tokenUrl`, `userinfoUrl`, `pkce: false`, a `profile` mapping and an
`emailLookup`; the full shapes are on [Visitor sign-in](/self-host/session).
The sign-in gate no longer words a provider button itself: the button's text is
the app's own message (`labelKey`) or the provider's `label`, so
`gate.provider.google` and `gate.provider.github` are removed, and an app with
a provider adds the message `auth.error.email_missing`.

**Security.** These are refused where 4.0 let them through:

- An edit policy may only name `appearance.json`, `navigation.json`,
  `layout.receipt.json`, `surfaces/**/*.receipt.json` and `messages/*.json`;
  `auth.json`, `connections.json`, engine declarations and the policy itself
  are never editable, and more path segments are locked. A policy that listed
  one of those is refused: move the setting out of the library.
- No token, code or client credential goes over plain http, except to
  `localhost`, `127.0.0.1`, `[::1]` or `*.localhost` (`INSECURE_TOKEN_URL` in
  `pwf validate`). An `auth.json` issuer, endpoint or `apiBase` that is
  `http://` on another host must become `https://`.
- Under `minGroup` above 1 the plain total of an `aggregate` answer is withheld
  while a small group exists; show the grouped answer's own total.
- A declared engine's `search.path`, `enrich.path`, `enrich.batch.path`,
  `media.derived[].path` or an address in a `search` body may not begin with a
  placeholder (`{x}`): start it with a fixed path or an `https://` address. A
  value bound into an address must be one safe path segment.

**The command line.** `pwf login`, `pwf whoami` and `pwf logout` sign in to the
new PhiWebs platform (the market) instead of the studio: sign in again, an
earlier session is not read. `pwf add @pwpack/<name>` and `pwf create
--foundation @pwpack/foundation` take a pack from the market with your
organisation's licence. New: `pwf outdated`, `pwf update` and `pwf licence
verify`. Removed: `pwf publish`, `pwf publish --status`, the studio tools and
`phiwebs_sign_in` of `pwf mcp`, and the options `--local-only`, `--server`,
`--studio` and `--studio-url`. See the [CLI](/cli) page.

## 4.1 to 4.4

**Coming from 4.2 or 4.3.x.** 4.3.1 was never published: everything in it ships
in 4.4.0, so 4.3.0 to 4.4.0 is one step. Install `@pwfabric/cli@4.4.0` (it
depends on the core packages at `^4.4.0`) and the packages at 4.4.0. Then, in
this order: move `import … from '@pwfabric/embed'` to `@pwfabric/runner/embed`;
replace `engines.pwfabric` with `"runtime"` in each `pwpack.json`; if an
`oidc` provider's e-mail is trusted without an `email_verified` claim, add
`"trustEmail": true`; if a query supplies a connection-config path value, pass
it raw (see **Path values** below); if `pwf dev --issuer declared` fails for an
issuer whose keys are on another origin, declare `issuer.jwksUri`. Then run
`pwf validate`.

4.2 adds the `pw-locationchange` event and the `{entityType}` placeholder in
upload paths; 4.3 and 4.4 are the steps below. Packs that accept 4.x keep
working.

**The runtime contract.** A pack or an app states the runtime it is made for
with `pwpack.json` `"runtime": "4"` (or `"4.2"` when it uses something added in
that minor) instead of `engines.pwfabric`. `pwf validate`, `pwf build` and
`pwf doctor` judge `runtime` against the engine and refuse a folder or a pinned
pack it does not fit with `RUNTIME_CONTRACT_EXCLUDED`. `pwf validate` warns
`RUNTIME_NOT_DECLARED` while `engines.pwfabric` stands alone: replace

```json
{ "engines": { "pwfabric": ">=4.0 <5" } }
```

with `"runtime": "4"`. A folder that holds both is judged by `runtime`;
`engines` is ignored, with an `ENGINES_IGNORED` note. `pwf create` writes
`runtime` and `"formatVersion": "1.3"`. The engine's contract is `4.4`; a pack
that declares `"runtime": "4.3"` or lower still runs.

**The packages.** `@pwfabric/runner` absorbs `@pwfabric/embed`:

- `import … from '@pwfabric/embed'` becomes `import … from '@pwfabric/runner/embed'`;
- `@pwfabric/embed/embed.js` becomes `@pwfabric/runner/embed.js`, and
  `@pwfabric/embed/static.js` becomes `@pwfabric/runner/static.js`.

`@pwfabric/embed` stays as a deprecated shim until 5.0 (the old specifiers keep
working). `react` and `react-dom` are optional peers of the runner: only
`@pwfabric/runner/embed` needs them. `@pwfabric/authoring` is frozen (last published 4.3.0)
and removed in 5.0; a block that imports `defineBlock` from it still renders.
The engine is seven packages released together (`contracts`, `core`,
`runtime`, `runner`, `compiler`, `pack` and the `embed` shim); `@pwfabric/cli`
has its own version line and tag, and depends on the core with a caret range.

**Releases.** A stable release is published on npm only: first under the
dist-tag `next`, verified from a clean machine, then promoted to `latest`. A
prerelease (`X.Y.Z-next.N`) is published on GitHub Packages only, with a read
token, and is never on npm and never `latest`. Production runs on stable
versions. The core packages release together under `v<version>`; the CLI has
its own tag (`cli@<version>`).

**Sign-in: `trustEmail`.** An `oidc` provider's e-mail is now treated as not
verified when the provider sends no `email_verified` claim (before, only an
explicit `false` blanked it). A provider whose e-mail you trust without that
claim says so with `"trustEmail": true` in its declaration (default `false`).
`trustEmail` cannot be edited through a library edit policy.

**Issuer keys on another origin (`jwksUri`).** `pwf dev --issuer declared`
reads the issuer's keys from the `jwks_uri` of its discovery document, which
must be on the issuer's own origin (https, or loopback); a redirect is not
followed. An issuer whose keys live on another origin (Google: sign-in at
`accounts.google.com`, keys at `www.googleapis.com`) names them in `auth.json`:

```json
{ "issuer": { "issuer": "https://accounts.google.com", "clientId": "…", "jwksUri": "https://www.googleapis.com/oauth2/v3/certs" } }
```

The declaration is then used as written and the discovery document is not
asked. The default stays strict.

**Security.** These are refused or checked where 4.1 let them through:

- An edit policy checks every string inside an edited array or object value, at
  any depth: no binding expression (`{{`), no markup or control characters, no
  locked key, no `__proto__`, `constructor` or `prototype` key, and a cap on
  depth and size. Before, only top-level strings were checked.
- A theme token holding `;`, `{`, `}`, `<`, `>`, `@`, a backslash, `/*`,
  `url(` or `expression(`, or a stray quote, is dropped where it reaches a
  stylesheet (colours, lengths, shadows and font names are unchanged).
- A library file larger than 1 MB is not read: the bundled copy is used.
- A value that a data source's query supplies in place of connection config
  (a path override such as `sitePath`) is checked and encoded by the engine,
  one `/`-separated segment at a time. A value that is empty in the middle, is
  `.` or `..`, or holds `\`, `?`, `#`, a control character or a `%` sequence
  that decodes to one of these is refused and no request is sent. An entity
  type, a record id or a file name that is `.`, `..` or empty, or holds `/`,
  `\` or a control character, is refused the same way.
- **Path values: pass raw values.** The engine encodes the value once, when it
  is read from the query (`Sayfa 1` goes out as `Sayfa%201`, `A1:C5` as
  `A1%3AC5`). A value a pack already encoded (`Sayfa%201`) is now encoded again
  (`Sayfa%25201`): pass the raw text and drop the pack's own encoding. Values
  you set in the connection config are unchanged, and so are query-string
  parameters (filter, order, limit, `params`), which were always encoded.
- A declared connector sends the visitor's token only to an address on its
  declared origin and under its declared base path; a `path` template may not
  begin with a placeholder.
- `pwf dev` and `pwf run` answer 403 to a request whose `Host` is not
  `localhost`, `127.0.0.1`, `[::1]` or the `--host` name. If you reach the dev
  server under another name, give it with `--host`.
- A pagination `next` link is followed only when it is on the connector's
  declared host and under its base path; otherwise it is not fetched and the
  result reports `hasMore`.
- A literal `navigate` target that starts `//host` or `/\host` is refused.
