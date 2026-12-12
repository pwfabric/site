---
title: Upgrading to 4.0
description: What changes for an app, a block and a host moving to PWFabric 4.0 — the sign-in methods, the declared door scope, per-resource tokens, the removed Graph resolver and what is new.
updated: 2026-12-13
---

# Upgrading to 4.0

4.0 makes sign-in say what it is. The engine no longer names one vendor's
account or one vendor's API; an outside identity provider is an OIDC issuer the
app declares, and an outside API is a connection that declares its engine. An
app that signs in with `password`, `google` or `github`, and reads only its own
records, needs no change. The rest of this page is what does.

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
