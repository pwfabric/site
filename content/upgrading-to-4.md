---
title: Upgrading to 4
description: What changes for an app, a block and a host moving to PWFabric 4.0 and then 4.1 — the sign-in methods and providers, the declared door scope, per-resource tokens, the removed Graph resolver, the edit allowlist and what is new.
updated: 2026-12-13
---

# Upgrading to 4

This page covers 4.0 and, at the end, the short step from 4.0 to 4.1
([4.0 to 4.1](#40-to-41)). Coming from 3.x straight to 4.1: read both, and
note that 4.1 removes the `google` and `github` methods that 4.0 still kept.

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
"providers": [
  { "id": "google", "label": "Google", "kind": "oidc", "issuer": "https://id.example",
    "clientId": "<client id>", "scopes": ["openid", "email", "profile"], "clientType": "confidential" }
]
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
