---
title: CLI
description: Every pwf command and option in PWFabric 5.6 — create, dev, build, validate, pack, archive, add, font, run, migrate, media, locale, page, records, upgrade, check, compare, shoot, doctor, the MCP server for AI coding tools, and signing in to PhiWebs for its market packs.
updated: 2026-12-31
---

# The `pwf` command line

This page describes `pwf` 5.6, the current release on npm. What changed
from 4.x is in [Upgrading to 5.0](/upgrading-to-5).

`pwf` creates, develops, checks, packs and serves PWFabric applications using
only the engine's own packages. It carries the open foundation pack
(`@pwpack/foundation` 4.5.0, Apache-2.0), so `pwf create` starts an app with
no account and no network, and so do the other commands. `pwf mcp` serves the
same work to AI coding tools. A few commands talk to
[PhiWebs](https://phiwebs.com), the platform PWFabric was built for, and need
`pwf login`: they get the PhiWebs Market packs your organisation's licence
covers (`pwf add @pwpack/<handle>/<name>`), show which of them are behind
(`pwf outdated`) and move them (`pwf update`), and `pwf licence verify`
checks a licence file offline. Every other command works without an account
and without a network.

Install it with Node 22. The releases of the `@pwfabric/*` packages are on
the npm public registry, so installing needs no token and no `.npmrc` setting.
(Versions 3.15.0 and 4.0.0 were published on GitHub Packages only; 4.1.0 and
later are on npm.)

Then `npm install -g @pwfabric/cli` installs the current release, 5.6.0, or
run it once with `npx -p @pwfabric/cli pwf <command>`. Since 5.6.0 npm and
`npx` install the dependencies a release was published with, not the newest
ones of that day. `pwf --version` prints
the installed version. The
[quick start](/quickstart#track-c--build-a-pwfabric-app-from-scratch) walks
through the commands in the order you use them.

```text
pwf <command> [options]
pwf help                   lists the commands
pwf <command> --help       prints one command's usage
pwf --version              prints the version
```

Options take a value as `--flag value` or `--flag=value`; everything after a
lone `--` is positional. Exit codes: `0` success, `1` failure (an invalid
pack, a missing file, a refused write), `2` wrong usage.

| Command | What it does |
|---|---|
| [`create`](#pwf-create) | Create a new app folder standing on a foundation pack, or a new pack folder |
| [`dev`](#pwf-dev) | Serve the app locally and reload it on every change |
| [`build`](#pwf-build) | Assemble the app into a static pwapp folder |
| [`validate`](#pwf-validate) | Check a pwpack folder and the packs it pins |
| [`pack`](#pwf-pack) | Write the deterministic `.pwpack` archive of a folder |
| [`archive`](#pwf-archive) | Write a built app as one `.pwapp` file |
| [`add`](#pwf-add) | Install a pack (`.pwpack`, folder or PhiWebs pack id) into the project and pin it, add a block, or declare a connection |
| [`font`](#pwf-font) | Add a font family's woff2 files to the app and declare them in its theme, or remove one |
| [`run`](#pwf-run) | Serve a built pwapp (folder or `.pwapp`) on a local port |
| [`migrate`](#pwf-migrate) | Move each block's zod schema into its manifest (engine 3.0) |
| [`mcp`](#pwf-mcp) | Serve the pwf tools to an MCP client (Claude Code, Cursor, VS Code, Gemini CLI, …) |
| [`login`](#pwf-login) | Sign in to PhiWebs (opens the browser); only the PhiWebs pack commands need it |
| [`logout`](#pwf-logout) | Sign out of PhiWebs and delete the saved session |
| [`whoami`](#pwf-whoami) | Show the PhiWebs e-mail and organisation pwf is signed in as |
| [`outdated`](#pwf-outdated) | Show each pinned PhiWebs pack: pinned, newest and newest licensed version |
| [`update`](#pwf-update) | Move pinned PhiWebs packs to the newest version your licence covers |
| [`licence`](#pwf-licence-verify) | Verify a signed PhiWebs licence file offline |
| [`media`](#pwf-media) | Add an image to media/, with its provenance and (in an app) its declaration |
| [`locale`](#pwf-locale) | Add a language to the app, or show how complete each language's words are |
| [`page`](#pwf-page) | Add a page to the app: its receipt (empty, or from a pattern) and its place in the page order |
| [`upgrade`](#pwf-upgrade) | Move the app's pinned packs to newer builds, reporting what changed between them |
| [`check`](#pwf-check) | Check a built pwapp: broken internal links, page weight, hydration of the first paint |
| [`compare`](#pwf-compare) | List the addresses an older build answered that a new build no longer does |
| [`records`](#pwf-records) | Import or export the records an app ships (app/content), checked against its entities |
| [`doctor`](#pwf-doctor) | Show what pwf runs with and what the folder needs: engine, Node, packs, routing, languages, sign-in |
| [`shoot`](#pwf-shoot) | Screenshot a built app's pages at chosen widths and colour schemes (needs Playwright) |

## `pwf create`

```text
pwf create <name> [--dir <path>] [--foundation <folder|.pwpack|pack id>] [--auth-url <url>] [--api-url <url>] [--force]
```

| Argument / option | Meaning |
|---|---|
| `<name>` | Lower-case letters, digits and hyphens. The app's id is `@pwpack/local/<name>`. |
| `--dir <path>` | Where to write the app. Default `./<name>`. |
| `--foundation <folder\|.pwpack\|pack id>` | Another foundation pack to stand on: a folder or a `.pwpack` (a foundation of your own), or a pack id to download from the PhiWebs market (needs [`pwf login`](#pwf-login) and a licence for it). Default: the `PWF_FOUNDATION` environment variable; without either, the foundation shipped with `pwf`. |
| `--auth-url <url>`, `--api-url <url>` | The PhiWebs auth service and market API, for a pack id (as for [`pwf login`](#pwf-login)). |
| `--force` | Write into a folder that is not empty. |

Without `--foundation`, `pwf create` stands the app on the foundation pack
that ships with `pwf`: `@pwpack/foundation` 4.5.0, Apache-2.0, carried in
the `@pwfabric/cli` package as `foundation/foundation.pwpack` and built from
the engine repository's [`packs/foundation`](https://github.com/pwfabric/pwfabric/tree/main/packs/foundation). No sign-in, no network.

Writes `pwpack.json` (`"formatVersion": "1.3"`, `"runtime": "5"`, the
foundation required at `^<major>.0.0` and pinned), `app/plan.json`,
`app/definitions/appearance.json`, `app/definitions/navigation.json`,
`app/surfaces/home.receipt.json`, `atoms/README.md` and `.gitignore`. The
home page is made from the foundation's own heading, text and button blocks
(whichever it has), and the theme is one of the foundation's themes. The
foundation is copied into `.pwf/packs/<id>@<version>/` and pinned in
`pwpack.json` by content hash, so `dev` and `run` work offline.

```console
$ pwf create my-app
Created @pwpack/local/my-app in …/my-app
  foundation @pwpack/foundation@4.5.0 (sha256:1cd8f499…)
  taken from the foundation shipped with pwf
  cached in  .pwf/packs/@pwpack/foundation@4.5.0
  home page  heading, text, button; theme theme-base
```

A foundation that is not valid (`FOUNDATION_INVALID`, with its errors) or has no
heading, text or button block (`FOUNDATION_NO_STARTER_BLOCKS`) is refused.
A pack id is downloaded as [`pwf add`](#pwf-add) downloads one, and must hold
the id and version asked for.

### `pwf create --pack`

```text
pwf create --pack <name> [--dir <path>] [--id <pack id>] [--requires <folder|.pwpack>] [--force]
```

| Argument / option | Meaning |
|---|---|
| `<name>` | Kebab-case: lower-case letters, digits and single hyphens, starting with a letter, 2–50 characters. `pwf create <name> --pack` works too. |
| `--dir <path>` | Where to write the pack. Default `./<name>`. |
| `--id <pack id>` | The pack's id. Default `@pwpack/<name>`. Written `@<scope>/<name>` or `@<scope>/<publisher>/<name>`. |
| `--requires <folder\|.pwpack>` | A pack this one stands on. It is validated, copied into `.pwf/packs/<id>@<version>/`, pinned in `packs[]` by content hash and added to `requires` as `^<major>.0.0`, as [`pwf add`](#pwf-add) does. |
| `--force` | Write into a folder that is not empty. |

Writes an empty pack: `pwpack.json` (version `0.1.0`, `"formatVersion":
"1.3"`, `"runtime": "5"`, `requires` empty unless `--requires` is given),
`README.md` with the next
commands, `atoms/README.md` and `.gitignore`. No block is written: add one
with [`pwf add block`](#pwf-add-block). The folder validates clean with
`pwf validate`.

## `pwf dev`

```text
pwf dev [dir] [--port <n>] [--host <name>] [--allow-host <name>]... [--router <hash|path|auto>] [--base <path>]
        [--local-host | --no-host] [--as <role>[,<role>]] [--issuer <stand-in|declared>]
        [--cors <origin>]... [--debug]
```

| Argument / option | Meaning |
|---|---|
| `dir` | The app folder. Default: the current folder. |
| `--port <n>` | Port to listen on, `0`–`65535`. Default `4600`; `0` picks any free port. |
| `--host <name>` | Interface name or address to bind. Default `127.0.0.1`. The dev server answers 403 to a request whose `Host` header is not `localhost`, `127.0.0.1`, `[::1]` or this name (on `0.0.0.0` an IP address is accepted too). |
| `--allow-host <name>` | Also answer requests whose `Host` header is this name: a bare host name or address, exact, with no port and no wildcard. Repeat it, or separate names with commas, for more. For a preview reached through a proxy or a name of its own. It only adds names: any other `Host` is still refused with 403, which keeps a page on another site from reaching the dev server by DNS rebinding. |
| `--router <mode>` | How the app routes, as [`pwf build --router`](#pwf-build). Default `hash`. |
| `--base <path>` | The path the app is served under, for `path` and `auto`, as `pwf build --base`. The app is served at that path (`/docs` is sent on to `/docs/`). Default `/`. |
| `--local-host` | Mount the local host for sign-in and data even when the app declares neither. |
| `--no-host` | Do not mount the local host, even when the app declares sign-in or records. |
| `--as <roles>` | Sign `dev@example.test` in with only these of the declared roles (comma-separated), or as `member` with none, to try what each role may do. Default: every declared role. |
| `--issuer declared` | For an app of topology `external`: sign in at the issuer `auth.json` names, so the app's connections get a real token, instead of at the local stand-in issuer ([below](#pwf-dev)). `pwf run` takes it too. |
| `--cors <origin>` | Let pages on this exact origin read the app and the local host across origins ([below](#cross-origin-requests---cors)). Repeat for more. Default: none. |
| `--debug` | Print an engine error with its stack trace. Without it, an engine error is one line. |

**Served as `pwf run` serves the build.** Every address is answered as
[`pwf run`](#pwf-run) answers the same build: a page's own document, the
app's `404.html` with status `404` for a page path no file answers (the
shell, under hash routing), and the headers the build's `_headers` declares,
its Content-Security-Policy included. Caching is off: every answer is
`Cache-Control: no-store`.

**The local host.** When the app declares sign-in or records, `pwf dev`
mounts a development host under `/_host` beside the pages: records live in
memory, seeded from `app/content/` then `app/data/` (again whenever those or
`entities.json` change); no password is checked; nothing survives a restart.
The access rules of `auth.json` apply: `dev@example.test` signs in with every
declared role (or the ones `--as` names), any other e-mail as a plain member.
(It was `dev@localhost` before 5.3.0, which an `email` field refused, so a rule
that matches the caller's e-mail could not be tried.) An entity field's
`minLength`, `maxLength` and `pattern` are kept since 5.3.0 (they were
dropped when `entities.json` was read), so a write that breaks them is
refused. It answers the
[data](/self-host/data) and [session](/self-host/session) protocols, so the
whole loop runs on your machine. Every provider the app declares
(`providers` in `auth.json`, of kind `oidc` or `oauth2`) is played by a
stand-in that makes no network call: the button opens a transaction, the
callback redeems it once and sets the session cookie, and a declined consent
(`error=access_denied`) returns to the app with `?auth_error=` and no session.

**Signing in at the declared issuer.** An app whose `auth.json` is
`topology: "external"` normally signs in at a stand-in issuer the local host
runs. With `--issuer declared` the visitor signs in at the issuer the app names
(its stated `apiBase` and endpoints stand), and the local host accepts that
issuer's door token when its RS256 signature (the issuer's published keys),
issuer, audience (as written or without its URI scheme), expiry and scopes
check out. `issuer.subjectClaim` (default `sub`) and `issuer.emailClaim`
(default `email`, believed only with `email_verified`) name the claims that
hold the caller's id and e-mail. The keys come from the `jwks_uri` of the issuer's discovery document, on the issuer's own origin; an issuer whose keys are on another origin (Google) states them as `issuer.jwksUri` in `auth.json`. The stand-in issuer redeems a door token only
for the `doorScope` the app declares, so an app with an `audience` states
`doorScope` beside it.

The same pieces are a public entry for hosts of your own:
`import { accessOf, RecordStore, rewriteEntitySources, authAddresses } from '@pwfabric/cli/host'`
(see [Data and receipts](/self-host/data#what-your-host-must-provide)).

Builds the app, serves it, watches the folder and rebuilds and reloads the
page on every change. Runs until Ctrl+C. When a build fails, the terminal
lists the errors, each with its code and file (a JSON syntax error is
`JSON_INVALID <file>`, never a stack trace), and the open page reloads into a
"Build failed" page listing the same errors, which it also prints in the
browser console. The next good build reloads it into the app. If the port is
taken, it says so; pass another `--port` or `--port 0`.

```console
$ pwf dev
built in 736 ms — 1 page, 3 block types, 57/58 atoms compiled (57 from cache; 1 skipped: RestConnector (connector declared as data, no code to compile))
watching …/my-app (file events)
pwf dev: serving …/my-app at http://127.0.0.1:4600/
press Ctrl+C to stop
built in 619 ms — 1 page, 3 block types, 57/58 atoms compiled (57 from cache; 1 skipped: RestConnector (connector declared as data, no code to compile))
```

`pwf dev` holds its requests until the first build is done (it used to
answer 404 while building). The last line is the rebuild after a saved change. "Skipped" names the atoms
that have nothing to compile and why: here a connector that is a declaration
only.

## `pwf build`

```text
pwf build [dir] [--out <dir> | --out-app <dir>] [--router <hash|path|auto>] [--base <path>]
```

| Argument / option | Meaning |
|---|---|
| `dir` | The app folder. Default: the current folder. |
| `--out <dir>` | Where to write the built app. Default `<dir>/.pwf/out/`. |
| `--out-app <folder>` | Instead, write the app as a JS-free app folder for a host that mounts apps ([below](#an-app-folder-for-a-hosting-page)). |
| `--router <mode>` | How the built app routes: the `router` it passes to `runApp()`. `hash` (default): `#/<page>` addresses, which work on every static host. `path`: clean `/<page>/` addresses; every page is a document of its own (`index.html` for the entry, `<page>/index.html`, and `404.html` for an address that names no page), which a static host serves as it is. `auto`: path routing where the browser can, else hash; the shell also carries `<meta name="pw-router" content="path">`. |
| `--base <path>` | With `path` or `auto`: the path the app is served under, written as the shell's `<base href>`. Default `/`; `--base /shop/` for an app served at `/shop/`. |

Assembles the app into a static **pwapp**: `index.html`, the runner and its
assets, one compiled bundle per block type, connector engines, and the app's
JSON under `pwpack/`. It runs [`pwf validate`](#pwf-validate) first and
refuses whatever `validate` refuses: an app with any validate error (a
`MESSAGES_MISSING`, a `BEHAVIOR_EVENT_INVALID`, an `UNKNOWN_BLOCK_TYPE`, …)
writes nothing, and each error is printed in build's own format, with the same
codes and words. Then it prints the build's own diagnostics; on any error,
nothing is written and the exit code is `1`. Compiled atoms are cached in
`.pwf/build-cache/`.

```console
$ pwf build
built 1 page, 3 block types, 0 engines — 57/58 atoms compiled (0 from cache; 1 skipped: RestConnector (connector declared as data, no code to compile)) in 3002 ms
wrote 34 files to .pwf/out

$ pwf build --router path
built 1 page, 3 block types, 0 engines — 57/58 atoms compiled (57 from cache; 1 skipped: RestConnector (connector declared as data, no code to compile)) in 2017 ms
router: path, base / — one document per page (<page>/index.html) and 404.html, which a static host serves as they are
wrote 35 files to .pwf/out
```

An app that `pwf validate` refuses is not built:

```console
$ pwf build
error   app/surfaces/home.receipt.json  BEHAVIOR_EVENT_INVALID  app/surfaces/home.receipt.json behaviors[0].event "block.click" is not a block event: write <namespace>:<name>, such as "block:click" (the dotted 4.x form never fires)
pwf build: 1 error; nothing written
```

#### Which packs a build runs

A pinned pack is compiled only when its cached content in `.pwf/packs/`
still matches the pin `pwf add` wrote. A pin without a hash is
`IDENTITY_INVALID`; a cache whose content changed is `PACK_PIN_MISMATCH`.
Both are errors: run `pwf add` for the pack again, and never edit
`.pwf/packs/`. For the foundation, the fix these errors (and
[`pwf doctor`](#pwf-doctor)'s `PIN_NOT_CACHED`) print names the `.pwpack`
shipped with `pwf`, not the market.

With no operator policy, every pack that matches its pin is trusted: that is
a developer building their own app. A build operator (a hosted builder, a CI)
narrows it from outside the app tree with the environment:

| Variable | Holds |
|---|---|
| `PWF_TRUSTED_PACKS` | Pack digests, `sha256:<64 hex>` as `pwf pack` prints them, separated by commas, spaces or new lines, or a JSON array of strings. |
| `PWF_TRUSTED_PACKS_FILE` | The path of a file holding such a list. |

With either set, the build is strict: only listed packs run natively. A pack
that is not listed but has a `view/1` rendering (`view.json`) for every block
is drawn from that data only (`PACK_VIEW_ONLY`, a note); any other is refused
with `PACK_NOT_APPROVED`. A list entry that is not a digest is
`TRUST_POLICY_INVALID`. The app's own source always runs: it is the author's
code. A refused pack does not hide the build's other findings, so the pages
that place its blocks are reported too.

```console
$ PWF_TRUSTED_PACKS=sha256:0000…0000 pwf build
error   pwpack.json  PACK_NOT_APPROVED  @pwpack/foundation@4.5.0 (sha256:1cd8f499…) is not on the operator's trust list (PWF_TRUSTED_PACKS) and has no view/1 rendering for every block: review it and add its digest to the list
error   app/surfaces/home.receipt.json  UNKNOWN_BLOCK_TYPE  page "home" places a block of type "button", which neither the app nor its pinned packs define
…
pwf build: 4 errors; nothing written
```

Each block's and capability's execution decision is written into
`blocks/manifest.json` (and `capabilities/manifest.json`) as `execution`; one
the execution contract refuses is `EXECUTION_BLOCKED`. The build ships the
capability modules the app calls (an expression naming `<namespace>.` or a
`capability` action) as `capabilities/<namespace>.<hash>.mjs`, and writes
`manifestLocks` into the boot script, so the runner checks the blocks,
engines and capabilities manifests before it mounts the app.
`SOURCE_DATE_EPOCH` sets `publish.json`'s `publishedAt`, for a reproducible
build.

Every page's document holds that page's **first frame as plain HTML**, laid out
for every window width, so a reader without scripts — and a search engine —
reads the page's words; the runner then adopts that HTML instead of drawing the
page again. Its `<head>` is the page's own: its title, its description and,
when `app/plan.json` declares the app's public `origin` (`"origin":
"https://example.com"`), its canonical address and Open Graph tags
(`og:image` from the plan's `image`). A record page's canonical address keeps
the query keys its `recordId` and its title read (5.3.0; see
[Pages, routes and links](/self-host/envelope#pages-routes-and-links)). With an origin the build also writes
`sitemap.xml`, and `robots.txt` names it, plus [`llms.txt`](https://llmstxt.org)
(every page with its title and description) and `llms-full.txt` (every page's
words as text, the navbar and footer once at the end). A path-routed build runs as it is on
any static host and under [`pwf run`](#pwf-run); an unknown address is answered
with `404.html`, status 404 (see
[Routing on a static host](/self-host#routing-on-a-static-host)).

**The first paint runs in a sandbox.** The build draws each first frame in an
isolated JavaScript sandbox, [isolated-vm](https://github.com/laverdet/isolated-vm),
an optional dependency with prebuilt binaries for Linux, Windows x64 and macOS
on Apple silicon. Block, shared-module and capability code gets no Node APIs;
every call has a time limit (`PWF_SANDBOX_TIMEOUT_MS`, default 5000 per page)
and the sandbox a memory limit (`PWF_SANDBOX_MEMORY_MB`, default 128). Where
isolated-vm cannot be loaded (Intel macOS, Windows on ARM, Node 25), the first
frame is skipped with one warning per build
(`STATIC_PAINT_SANDBOX_UNAVAILABLE`) and the pages render in the browser;
`PWF_REQUIRE_SANDBOX=1` makes that an error
(`STATIC_PAINT_SANDBOX_REQUIRED`), for a CI that must ship a first frame. The
first frame never draws the signed-out state: the account control is left
empty and the browser fills it in once the session is known. A branch that
reads a source that has not answered yet (`visibleWhen`, `if`, `repeat`) is
drawn as its wrapper only, so an empty-state text is not baked into the page.
Since 5.3.0 the first frame is drawn with no clock: `today()` and `now()` are
empty in it, and the visitor's day comes in with the update after hydration.
A date field's `max: "{{today()}}"` stayed the build's day before, so from
the next day the form refused today. The build stays the same bytes on every
run.

Since 5.3.0 every built app also prints dark ink on white, whatever its
palette: `theme.css` carries `@media print` rules that hide the app's chrome
(`[data-pw-print="hide"]`: the navbar, sidebar, bars and the session bar). An
app whose one locale is right-to-left gets `dir="rtl"` on `<html>`. A build
cut short no longer blocks the next one: an output folder without
`publish.json` but with the engine's own files is taken for an interrupted
build and replaced; a folder that is not a build is still left alone.

Block styles that more than one page writes, or that one page writes more
than once (a block placed ten times), are sent once, in a shared
`assets/frame.<hash>.css` that every page links; the page keeps an empty
`<style data-pw-shared>` in each place, and the runner puts the text back
before it hydrates. Only a style that means the same there as inline is
shared: no `@import`, and every `url(…)` a `data:` URL, an `https://`
address or a root-relative path. [`pwf check --weight`](#pwf-check) counts
the shared stylesheet with each page that links it, so a page's figure
changes when its styles move there (5.0 shares styles with `data:` URLs and
rules repeated on one page, which earlier builds kept inline).

An app whose `app/definitions/auth.json` is `topology: "external"` gets its
sign-in envelope, `pwpack/auth.json`, from the declaration: provider
`oauth2-pkce`, `issuer`, `clientId`, `scopes` (with `offline_access` added
unless `issuer.refresh` is `false`), the stated `authorizeUrl` and `tokenUrl`,
`audience`, `doorScope`, `resource` and `apiBase`. The sign-in button works on a
static host with no further file; a host's own `auth.json` replaces it. The
build refuses a connection name declared twice (`CONNECTION_DUPLICATE`).
`pwf dev --no-host` writes the same envelope.

#### An app folder for a hosting page

`pwf build --out-app <folder>` writes the app as a folder a host page can open
beside other apps, with no script of its own: `app.json` and `pwpack/`.
`app.json` holds the app's id, its title and description by language tag, the
`engine` version, the `entry`, and `requires`: the identity it needs
(`oidc`, `password` or `none`), its `issuer`, the `scopes` and the `resources`
they are for, and the block types it uses. It also holds `order`, `visible`,
`host` and `audience`. `pwpack/` holds the definitions, the receipts, the
media and `engines.json`. An app that carries a bundled engine is refused
(`OUT_APP_BUNDLED_ENGINE`), and an app that asks for scopes must declare
`requires.resources` in `app/launcher.json` (`OUT_APP_NEEDS_RESOURCES`). An app
that needs no sign-in has identity `none`. The host side, `mountApp` and the
app library, is on [Self-hosting](/self-host#mounting-apps-into-a-page).

The build also writes the app's **Content Security Policy**, derived from what
the app declares: its data addresses, its connections' engine hosts, its
sign-in addresses, its media and its webfonts. A media or frame address
opens the policy only when a prop that holds an address carries it, alone: an
address in a `label`, `alt`, `text` or `description` opens nothing. The policy is in `index.html`
as a `<meta>`, in `_headers` (the convention most static hosts read) and in
`publish.json` as `csp.policy`; serve it as a header where you can. Anything
it cannot resolve at build time (a compiled engine, a host templated with
config the connection does not set) is listed in `csp.unresolved` and is not
allowed; an entry for a media address names the `directives` (`img-src`,
`media-src`, `frame-src`) a host that learns the origin at run time extends,
in the response header **and** in the page's `<meta>` (a browser enforces
both). What a host must add is in the `hosting-security` document of the
[specification](/specification).

### Sites that may frame the app

No site may show a built app in a frame: its policy says
`frame-ancestors 'none'`. An app meant for another site's page, such as an
intranet, lists the sites in `app/plan.json` (since 5.4.0):

```json
{ "frameAncestors": ["https://hub.example.com"] }
```

Each entry is an exact `https` origin: a lower-case host and, when it is not
443, a port. A wildcard, a keyword, `http`, a path or a repeated entry is an
error (`PLAN_FRAME_ANCESTORS_INVALID`), and the app then opens to no site. A
browser checks every page above the frame, so list each of them. The list is
only in the response header, so the host must send the build's headers.

### What else the build writes

It also writes `pwpack/theme.resolved.json`: the app's theme resolved to a few
colours and its font, for a host to brand pages it draws itself (a sign-in or
error page) without running the app's code. The runtime does not read it; the
format is in `pwapp-format` §2.7 of the [specification](/specification).

And it writes the **licence notice** of what it copies into the app: the
engine files (`assets/runner.*.js`, `assets/embed.*.js`) begin with a comment
that names the package, its version, its licence and the Licensor, and the
folder `LICENSES/` holds the `LICENSE` of each engine package in the app, the
notices of the third-party code in the renderer, the `LICENSE` and `NOTICE` of
each pinned pack that carries one, and a `README.txt` that says which file is
under which licence. Keep both when you publish the app (see
[Licensing](/licence)). It is a notice only: no licence key, no check, nothing
sent anywhere. An app's own `public/LICENSES/…` file that would replace one of
these is refused (`APP_PUBLIC_RESERVED`).

## `pwf validate`

```text
pwf validate [dir] [--json] [--edited <dir>]
```

| Argument / option | Meaning |
|---|---|
| `dir` | The pwpack folder. Default: the current folder. |
| `--json` | Print the raw result (`ok`, `issues`, `identity`, `layout`, `atoms`). |
| `--edited <dir>` | Also judge the app's files as edited in a library (the same paths as `pwpack/`: `appearance.json`, `surfaces/home.receipt.json`, `messages/tr.json`) against the app's edit policy, `app/definitions/edit-policy.json`. |

Runs the pack validator and prints its findings as errors, warnings and notes,
with the path each is about. Every `packs[]` pin is looked up in
`.pwf/packs/<id>@<version>/`: a build that is not there, or one whose content
hash differs from the pin, is an error, as `pwf build` makes it. A cached
pack the build would refuse (an older format, a runtime this engine does not
implement) is reported with each of its errors. Exit `1` when there is any
error, `0` otherwise.

A 5.0 folder declares `"formatVersion": "1.3"` (or a later `1.x`) and
`"runtime": "5"` in `pwpack.json`, and keeps every atom family under
`atoms/`. An older format is `FORMAT_VERSION_UNSUPPORTED`, a runtime of
another major `RUNTIME_UNSUPPORTED` and `RUNTIME_CONTRACT_EXCLUDED`, a folder
with `engines.pwfabric` and no `runtime` `RUNTIME_UNSUPPORTED` (with the
warning `RUNTIME_NOT_DECLARED`: `engines` alone no longer builds), and atom
families at the root `LAYOUT_ROOTLESS` or `LAYOUT_MIXED`: all errors. A
block manifest's `definition.events` must name each event
`<namespace>:<name>` (`BLOCK_EVENT_INVALID`), and so must a page's behaviors:
a dotted 4.x event such as `block.click` never fires and is an error,
`BEHAVIOR_EVENT_INVALID`. A `repeat` that is not an expression (a list
written in its place) is `BLOCK_REPEAT_INVALID`, and a folder under
`atoms/blocks/` with a manifest and no `component.tsx` (or `bundle.mjs`) is
`BLOCK_ENTRY_MISSING`, naming a `component.ts` or `index.tsx` it finds. See
[Upgrading to 5.0](/upgrading-to-5).

```console
$ pwf validate
Errors (1):
  UNKNOWN_BLOCK_TYPE app/surfaces/home.receipt.json: page "home" places a block of type "buton", which neither the app nor its pinned packs define
Notes (1):
  DOC_FILE atoms/README.md: atoms/README.md is documentation, not an atom
@pwpack/local/my-app@0.1.0: invalid (1 error, 0 warnings; layout canonical; 0 atoms)
```

Beyond the pack validator's own findings, `validate` (and `pack`) check the
app folder the way the local host reads it:

| Code | Severity | Meaning |
|---|---|---|
| `PIN_NOT_CACHED` | error | A pinned build is not in `.pwf/packs/`; `pwf add` it. |
| `PIN_HASH_MISMATCH` | error | The cached build's content hash differs from the pin; `pwf build` refuses it as `PACK_PIN_MISMATCH`. Add the pack again; never edit `.pwf/packs/`. |
| `PIN_INVALID` | error | A `packs[]` pin cannot name a cache folder. |
| `UNKNOWN_BLOCK_TYPE` | error | A page places a block type that neither the app nor a pinned pack defines; `pwf build` refuses it with the same words. Not judged while a pinned pack is not cached. |
| `BLOCK_ID_DUPLICATE` | error | Two blocks of one page, nested ones included, have the same `id` (an id is unique within its page); the message names both paths. `pwf build` refuses it too. |
| `BLOCK_REPEAT_INVALID` | error | A block's `repeat` is not an expression: a list, an object or `null` written in its place draws the template once. Put the list into the page's state or a source and repeat over it (`"repeat": "{{state.items}}"`). As a warning, since 5.0.1: the block repeats but has no `children`, so it is drawn once with no item. |
| `BEHAVIOR_EVENT_INVALID` | error | A page behavior's `event` is not `<namespace>:<name>`; the dotted 4.x form (`block.click`) never fires. Write `block:click`. |
| `BLOCK_ENTRY_MISSING` | error | A block folder has a manifest and no `component.tsx` (or prebuilt `bundle.mjs`), so it defines no block. |
| `CONTAINER_QUERY_ON_SELF` | warning | A rule inside an `@container` block selects the element that declares `container-type` itself; a container query is measured on the nearest ancestor container, so the rule never applies. Names the file, the line and the selector. |
| `ENDPOINT_NAMES_SOURCE` | warning | A rest source's `endpoint` reads another data source; an endpoint's expressions see page state (`state.*`) only, so the address resolves to nothing. |
| `FORM_FIELD_DUPLICATE` | warning | Two fields of one name in one form: both are sent, and a hidden `required` one blocks the form. |
| `SEED_INVALID` | error | An `app/data/<typeId>.json(l)` file the local host would reject. |
| `ENTITY_INVALID` | error | `app/definitions/entities.json` is not JSON, or an entry has no `typeId` or a field no `name`. |
| `ENTITY_UNDECLARED` | error | A page binds an entity type `entities.json` does not declare. |
| `AUTH_NO_WAY_IN` | warning | The app requires sign-in, or an access rule in `app/definitions/auth.json` grants records to a signed-in visitor (`member`, a role, an `own` rule, a `match` on the caller), but the `app` topology names no `methods` and no `providers`: no visitor can sign in, so those records reach nobody. The message names the rules and the fix (`"methods": ["password"]` with `registration`, a provider, or `"topology": "external"` with an issuer). |
| `AUTH_METHOD_INVALID` | error | `methods` in `app/definitions/auth.json` is not a list, or names anything but `password` (since 5.1.0; such a name used to pass and signed nobody in). Declare `google` or `github` under `providers`, or remove the name. `pwf build` and `pwf pack` refuse it too. |
| `HOST_MODULE_INVALID` | error | `app/host.mjs` does not compile. `pwf validate` compiles it without running it (since 5.1.0). |
| `ENTRY_NOT_A_PAGE` | error | The app's entry is not a page. It was the warning `APP_ENTRY_NOT_IN_ORDER` before 5.2.0. |
| `HOST_SUBPATH_IMPORT` | error | A block or capability imports a part of a package the page carries, such as `react-dom/client`; the block never loaded in the browser (since 5.2.0; it was a warning of the build). Import from the package itself (`react-dom`). What the page provides (`react/jsx-runtime`, `@pwfabric/runtime/data`, …), an import of a type, and a pack's block the app does not use are not refused. |
| `SOURCE_CYCLE` | error | Sources whose queries read each other in a circle, so that none can be asked (PWF3007, since 5.2.0). |
| `ON_SUCCESS_NOT_RUN` | warning | An `onSuccess` that names a `write` or an `auth:*` action, or a `capability` action in a capability's own: it is not run there (PWF6303, since 5.2.0; it was skipped without a word). Since 5.3.0 it covers a write's `onError` too. |
| `APP_UNREADABLE` | error | The app folder holds a link, so it cannot be read (since 5.2.0, also for `validate` and `pack`; `--json` answers with it). `UNSAFE_PATH` is a name no pack may hold. |
| `PACK_UNREADABLE` | error | A cached pack cannot be read (a link inside it). The message gives the command that puts the build back. |
| `REGISTRATION_UNSTATED` | warning | A password door does not state `registration`. The default is unchanged (`closed` when sign-in is required, else `open`); the message names the one the app gets, and with `open`, that every `member` rule is open to whoever registers. |
| `PROVIDER_INVALID` | error | A `providers` entry of `app/definitions/auth.json` is not a valid declaration: a missing address, a public client without PKCE, a secret written into the file, a duplicate id. An app with a provider also needs the message `auth.error.email_missing`. |
| `INSECURE_TOKEN_URL` | error | An address that would receive a token, a code or a client credential over plain http: an issuer, endpoint, provider address, `apiBase` or a connection's `resource` or base. Only `https`, or `http` on `localhost`, `127.0.0.1`, `[::1]` or `*.localhost`, is allowed. |
| `BLOCK_IMPORT_NOT_COMPANION` | error | A block's relative value import of another block's file, which the build refuses as `NOT_A_COMPANION`. |
| `REQUIRES_EXCLUDES_PIN` | warning | A `requires` range that the pinned build of that pack does not satisfy. |
| `ACCESS_RULE_MISSING` | error | A model `entities.json` declares is named by no `access` rule in `app/definitions/auth.json` (or there is no `access` block). A host that publishes the app serves such a model's records to nobody; add a rule, e.g. `{ "subject": "public", "model": "Product", "rule": "read" }` for public data. |

New in 5.4.0:

| Code | Severity | Meaning |
|---|---|---|
| `PLAN_FRAME_ANCESTORS_INVALID` | error | PWF1307. An entry of `frameAncestors` in `app/plan.json` is not an exact `https` origin, or is repeated ([Sites that may frame the app](#sites-that-may-frame-the-app)). |

New in 5.3.0, each with its number:

| Code | Severity | Meaning |
|---|---|---|
| `SOURCE_RECORD_ID_INVALID` | error | PWF3008. `recordId` beside `query`, `aggregate` or `serverQuery`, or on a `static` or `state` source ([One record by id](/self-host/data#one-record-by-id)). |
| `SOURCE_RECORD_ID_SUGGESTED` | note | PWF3009. A list that asks for one row by `id eq …`: `recordId` reads it with a `view` grant, where the list needs `list`. |
| `STATIC_DATA_EXPRESSION` | warning | PWF3010. A `{{…}}` in a `static` source's `staticData`, which is bound as written and never resolved. |
| `WRITE_VALUES_MISSING` | error | PWF3011. A `create` or `update` `write` with no `values` outside a form's `onSubmitAction`; inside one it sends the submitted fields. |
| `WHEN_TRUE_ACTION_REFUSED` | error | PWF3012. A `when:true` behaviour names a `write`, a `capability`, a `download`, an `auth:*` action or a `navigate` off the app. |
| `ENTITY_FIELD_RULE` | warning | PWF3108. A field rule the server cannot keep: a length or a `pattern` on a field that is not text or e-mail, a length that is not a whole number, a `pattern` that is not a regular expression, a minimum over its maximum, `min`/`max`/`integer` on a field that is not a number. |
| `ACCESS_CREATE_CANNOT_ASSIGN` | warning | PWF4106. A role may create records of a model with a `match` rule but holds no `update` on it without `own` or `match`: every record it creates for someone else is refused (403). |
| `ACCESS_VIEW_MISSING` | error | PWF4107. A `recordId` source reads a type the rules name but grant nobody `view`. |
| `BLOCK_PROP_BINDING_SOURCE` | error | PWF6108. A prop that declares `bindableFrom` is bound to a root it does not name (a source's rows where only page state may go). |
| `FRAME_ORIGIN_UNKNOWN` | warning | PWF6109. An `embed` or `iframe` block's `src` gives no host for `frame-src`, so the frame would stay empty. |
| `BLOCK_STYLE_EXPRESSION` | error | PWF6110. A `{{…}}` in a block's `style`, at any depth: style values are never resolved, so the look the page meant did not show. |
| `BLOCK_KEY_UNKNOWN` | warning | PWF6111. A block node carries a member nothing reads (`events` on a button, which did nothing), with the member it most likely meant. |
| `MAP_EXPRESSION_COMPUTED` | error | PWF6113. `map` is called with a second argument that is not written in the page; the runtime does not use it. Write the expression as text and pass outer values as a third argument: `map(rows, 'item.x * rate', { rate: state.rate })`, or read a field with `pluck`. |
| `BLOCK_KEY_NOT_READ` | note | PWF6114. `loadingWhen` or `errorWhen` on a block node, carried but not read; the block's own props say what it shows while loading. |

PWF6112, `BLOCK_STYLE_USE_LAYOUT`, is retired before it shipped: `style.order`
and `style.display: "none"` act on the block's wrapper in 5.3.0 (see
[Where the block sits](/authoring/define-block#where-the-block-sits)).

Since 5.2.0 every finding has a number, printed before its code
(`PWF2232 PACK_NOT_CACHED`); the code stays the finding's name.
`pwf validate --json`, `pwf doctor --json`, the MCP tools' data and the dev
server's status carry `number` beside `code`, and the list is
`@pwfabric/contracts/findings`. A script that reads the printed text by the
code at a fixed place must allow for the number.

`pwf validate` refuses what `pwf build` refuses (among them `EXECUTION_BLOCKED`,
`IMAGE_INVALID`, `ORIGIN_INVALID`, `RECEIPT_INVALID`, `PLAN_HEADER_INVALID`,
`PLAN_REDIRECT_INVALID`, `EDIT_POLICY_INVALID` and
`CAPABILITY_NAMESPACE_DUPLICATE`), and `pwf build` prints every warning of
`pwf validate`, each once. No app that builds before 5.2.0 is refused.
Since 5.3.0 that holds in two more places: a redirect from an address the app
serves (the entry `/`, a page's address, the engine's folders) is
`PLAN_REDIRECT_INVALID` (PWF1306) in `validate` too, where only the build
refused it; and a page in a subfolder (`app/surfaces/work/list.receipt.json`)
is checked like any other, the words its blocks need, its props and its theme
tokens included. A `{{…}}` in `plan.json`'s `titleTemplate` is
`PLAN_TITLE_TEMPLATE_INVALID`: the template is text as it stands.

## `pwf pack`

```text
pwf pack [dir] [--out <file|folder>]
```

| Argument / option | Meaning |
|---|---|
| `dir` | The pwpack folder. Default: the current folder. |
| `--out <file\|folder>` | Where to write. Default `<dir>/<name>-<version>.pwpack`, where `<name>` is the last segment of the pack id. A folder that exists gets `<name>-<version>.pwpack` inside it. |

Validates first and refuses on errors. The archive holds the pack content
only — `pwpack.json`, `LICENSE`, `NOTICE`, `README.md`, `app/`, `atoms/` and
`media/` — never `.pwf/`, `.gitignore` or the author's tooling
(`package.json`, `scripts/`, …). The same folder always gives the same
bytes; the printed hash is the content hash that pins use, and the digest a
build operator lists in `PWF_TRUSTED_PACKS` ([above](#which-packs-a-build-runs)).

```console
$ pwf pack --out ../dist
Packed @pwpack/local/my-app@0.1.0
  file  …/dist/my-app-0.1.0.pwpack
  size  1386 bytes, 6 files
  hash  sha256:fc74e456…
```

## `pwf archive`

```text
pwf archive [dir] [--out <file|folder>]
```

| Argument / option | Meaning |
|---|---|
| `dir` | An app folder (its `.pwf/out` is packed) or a folder built with `--out`. Default: the current folder. |
| `--out <file\|folder>` | Where to write. Default `<name>-<version>.pwapp`, in the app folder, or in the current folder when `dir` is a built folder. A folder that exists gets that file inside it. |

Since 5.5.0. Writes the built app as one file to deliver, which `pwf run`,
`pwf check`, `pwf compare` and `pwf shoot` open. It packs what
[`pwf build`](#pwf-build) wrote and builds nothing itself, and it needs no
`tar` program. The command prints the path, the size and the SHA-256.

It writes nothing when there is no build (`OUTPUT_MISSING`), when the build
lacks a file or holds a compiled module that is not the one the build wrote
(`OUTPUT_INCOMPLETE`, with the files named), or when the archive would be too
large to open: more than 5,000 files and folders, 20 MiB in one file or 50 MiB
in all.

The same build gives the same bytes on Windows, macOS and Linux with the same
Node.js release. Two builds of the same app differ by the time in
`publish.json`, unless `SOURCE_DATE_EPOCH` is set for `pwf build`.

## `pwf add`

```text
pwf add <path-to.pwpack|dir> [--dir <project>]
pwf add @pwpack/[<handle>/]<name>[@<version>] [--dir <project>] [--auth-url <url>] [--api-url <url>]
pwf add block <category>/<type> [--dir <project>]
pwf add connection <name> --origin <url> --auth <bearer|api-key|basic|none> […]
```

| Argument / option | Meaning |
|---|---|
| `<path>` | A `.pwpack` (or `.tgz`) archive, or a pwpack folder. |
| `<pack id>` | `@pwpack/<handle>/<name>` (such as `@pwpack/phiwebs/widgets`), optionally `@<version>`: a pack of the PhiWebs market that your organisation's licence covers. Needs [`pwf login`](#pwf-login). |
| `--dir <path>` | The project folder. Default: the current folder. |
| `--auth-url <url>`, `--api-url <url>` | The PhiWebs auth service and market API (as for [`pwf login`](#pwf-login)). |

Validates the pack, copies its pack content (no tooling) to
`.pwf/packs/<id>@<version>/` and pins it in `pwpack.json` `packs[]` by
content hash. In `requires` it writes `{ id, range: ^<major>.0.0 }`, unless
the folder already requires the pack at a range the installed version
satisfies: a range you tightened (`^4.1.0`) is kept, and one that excludes
the version is replaced. Run `pwf add` again whenever a pinned pack changes,
so the pin carries its new hash: a build refuses a cache that no longer
matches its pin ([`PACK_PIN_MISMATCH`](#which-packs-a-build-runs)).

To pin the foundation that ships with `pwf` again, name its archive in the
installed package, as in
`pwf add node_modules/@pwfabric/cli/foundation/foundation.pwpack` for a
project-local install.

**A pack from the market.** An argument that is a pack id, and not an existing
path, is fetched from the PhiWebs market with the session of `pwf login`:
`pwf` lists the pack's versions, takes the version given or else the newest
your organisation's licence covers, asks for a signed download address
(sending this project's id, a UUID that `pwf create` makes once per app folder
and keeps in `pwpack.json` as `projectId`), downloads it, checks the bytes
against the sha256 the market gave, and installs it exactly as a local
`.pwpack`. The archive must hold the pack id and version that were asked for
(`PACK_IDENTITY_MISMATCH`). The download address is short-lived and never
printed. `pwf pack` leaves `projectId` out of the archive. A version may carry
build metadata (`@1.2.0+b.7`). A request the market refuses is reported with
what to do:

| Code | Why | What to do |
|---|---|---|
| `NOT_ENTITLED` | Your organisation's licence does not include the pack. | Get a licence for it in your PhiWebs account. |
| `PACK_SCOPED_TO_APP` | The licence is for another project's app. | Buy the pack, or the plan that includes it, for this project. |
| `VERSION_OUTSIDE_WINDOW` | The version asked for is newer than the licence covers. | Take a version the licence covers (leave the version off to get the newest of those), or renew the licence. |
| `DOWNLOADS_SUSPENDED` | Your organisation's downloads are suspended. | Ask your PhiWebs organisation's owner. |
| `PACK_IDENTITY_MISMATCH` | The archive is not the pack and version asked for. | Nothing is installed; try again. |
| `API_MISMATCH` | The saved session belongs to another market API. | Sign in with `pwf login --api-url <url>`. |
| not signed in | No PhiWebs session. | Run `pwf login`. |

Resolving packs from npm is not supported.

### `pwf add block`

```text
pwf add block <category>/<type> [--dir <project>]
```

| Argument / option | Meaning |
|---|---|
| `<category>/<type>` | The block's category and type. Each is kebab-case, 2–50 characters, starting with a letter. The atom id is `<category>.<type>`. |
| `--dir <path>` | The pack or app folder (it has a `pwpack.json`). Default: the current folder. |

Writes `atoms/blocks/<category>/<type>/manifest.json` and `component.tsx`.
The manifest has `kind: "block"`, the id, `name` (the type a receipt
places), the category, `state: "experimental"`, an empty `definition.props`
and a `knowledge` skeleton to fill in before the pack is published. The
component renders from its props and holds no words of its own: the app
writes every word. Declare each prop in `definition.props` and read it in
the component. A type the folder already has, in any category, is refused.

`block` is the subcommand word, so a pack folder named `block` is added as
`pwf add ./block`.

### `pwf add connection`

```text
pwf add connection <name> --origin <url> --auth <bearer|api-key|basic|none>
    [--header <name>] [--items <path>] [--id <field>]
    [--page <key> --source <id> --path </collection>] [--dir <project>]
```

| Argument / option | Meaning |
|---|---|
| `<name>` | The connection's name: letters, digits, `_` or `-`, starting with a letter. Pages name it as a source's `connector`. |
| `--origin <url>` | The API's address, `https://api.example.com/v1`. Plain `http://` on a loopback host only (`localhost`, `127.0.0.1`). An address with a user name, a password, a query or a fragment is refused (`CONNECTION_SECRET`). |
| `--auth <kind>` | The kind of credential the API takes: `bearer`, `api-key`, `basic` or `none`. |
| `--header <name>` | With `api-key`: the header the key goes in. Printed for the host that stores the key; not written to the app. |
| `--items <path>` | Where the rows are in the API's answer, a dotted path. Default `data`. |
| `--id <field>` | The row field that identifies a row. Default `id`. |
| `--page`, `--source`, `--path` | Together: add to that page a data source with that id that reads the collection at that path through the connection. |

Writes `app/definitions/connections.json`:

```json
{ "connections": [{
  "name": "shop", "connector": "rest",
  "config": { "baseUrl": "api.example.com/v1", "itemsPath": "data", "idField": "id" },
  "engine": { "host": "{baseUrl}", "path": "/{entityType}", "auth": { "type": "bearer" },
              "read": { "items": "{itemsPath}", "id": "{idField}", "flatten": "*" } }
}] }
```

With `--page home --source products --path /products` it adds to the page's
`platform/persistence` the source
`{ "id": "products", "kind": "entity", "entityType": "products", "connector": "shop" }`,
read as `{{products}}`. A source for an outside API names its connection; it
never uses `authProviderRef`, which is the app's own sign-in token.

No secret is ever written: the app states where the API is and the kind of
credential, and the key itself is stored with the host that serves the app.
Running the command again with the same connection only adds the source. A
name already declared in another shape (`CONNECTION_EXISTS`), a page the app
does not have (`PAGE_NOT_FOUND`) and a source id the page already has
(`SOURCE_EXISTS`) are refused, and nothing is written.

## `pwf font`

```text
pwf font add <family> --from <path|https-url|npm:<package>[@<version>]> [--weight <w>[,<w>]]… [--style <s>[,<s>]]… [--subset <name>[,<name>]|all]… [--fallback <generic>] [--theme <id>] [--dir <project>]
pwf font remove <family> [--theme <id>] [--dir <project>]
```

| Argument / option | Meaning |
|---|---|
| `<family>` | The family name the typography tokens use (`Inter`). |
| `--from <path>` | A `.woff2` file, or a folder of them; a licence text beside them (`LICENSE`, `OFL.txt`) is copied too. In a folder, a file's name gives its weight and style when it says them (`inter-700-italic.woff2`). |
| `--from <https://…>` | One `.woff2` file to download. |
| `--from npm:<package>` | A font package from the npm registry, such as a Fontsource package: its files of the subsets, weights and styles asked for, each with its `unicode-range`, and the package's licence. Without `--fallback`, the package's category gives it (a serif family stands in as `serif`), and a variable file takes the package's own weight range. |
| `--weight <w>` | `400` (default), `700`, … (1 to 1000) or a variable range `"100 900"`. Several: comma-separated (`--weight 400,700`) or the flag repeated. |
| `--style <s>` | `normal` (default) or `italic`. Several: `--style normal,italic` or the flag repeated. |
| `--subset <name>` | For `npm:`: the subsets taken (`latin`, `latin-ext`, `greek`, `cyrillic`, `vietnamese`, …, or `all`); default `latin` and `latin-ext`. Several: `--subset latin,greek` or the flag repeated. Each file keeps its `unicode-range`, so a page fetches only the files for the characters it draws. |
| `--fallback <generic>` | The generic family drawn until a file arrives (`sans-serif`, `serif`, `monospace`, …). |
| `--theme <id>` | The app's own theme (`atoms/appearance/<id>`) to declare the family in, when the app has more than one (a page wears another with `appearance.use`). Default: the theme `app/definitions/appearance.json` uses. |

Copies the files into `media/fonts/`, records them in `media/provenance.json`
and declares them in the theme's `fonts`: in the app's own theme atom (`atoms/appearance/<theme>/manifest.json`) when `app/definitions/appearance.json` uses it, else in `appearance.json` `theme.fonts`. A file
that is not WOFF2 or is larger than 500 KB is refused (`FONT_FILE_INVALID`).
Nothing is downloaded when the app builds: fonts are the app's own files.
Running the command again changes nothing that is already there. Then name
the family first in a font stack (`typography.fontFamily`). A family whose
name is not a row of identifiers is quoted, in the stack `pwf font add`
advises and in the theme the build writes (`'Baloo 2', sans-serif`; since
5.3.0, `Baloo 2` was no font at all). A second shipped family for another
script (`"Caveat Brush", "Aref Ruqaa"`) is used for that script.

`pwf font remove <family>` takes the family out of the theme's `fonts` (the
same theme `add` chooses), deletes its files under `media/fonts/` that no
other theme of the app still declares, with their `media/provenance.json`
entries and the family's licence text, and drops the provenance entries of
files that are already gone (a font removed by hand:
`MEDIA_PROVENANCE_PATH_MISSING`).

## `pwf run`

```text
pwf run <dir|file.pwapp> [--port <n>] [--host <name>] [--issuer <stand-in|declared>] [--cors <origin>]...
```

| Argument / option | Meaning |
|---|---|
| `<dir>` | A built pwapp folder with an `index.html` (see `pwf build`, or an app exported by any other host). |
| `<file.pwapp>` | A built app as one file, from [`pwf archive`](#pwf-archive), served from memory. A gzipped tar of a build folder made by another program opens too. |
| `--port <n>` | Port to listen on. Default `4700`; `0` picks a free one. |
| `--host <name>` | Interface to bind. Default `127.0.0.1`. |
| `--issuer <mode>` | An app of topology `external` signs in at the local stand-in (`stand-in`, default) or at the issuer `auth.json` names (`declared`), as [`pwf dev --issuer`](#pwf-dev). |
| `--cors <origin>` | Let pages on this exact origin read the app and its records across origins ([below](#cross-origin-requests---cors)). Repeat for more. Default: none. |

```console
$ pwf run .pwf/out
Serving .pwf/out at http://127.0.0.1:4700/
Press Ctrl-C to stop.
```

For an app folder, or its `.pwf/out`, the app's records are served read-only
under `/_host` ([the records protocol](/self-host/data#the-endpoint-table)),
and `pwf run` prints a line saying so. A build copied elsewhere, or a
`.pwapp`, has no app folder beside it and so no records: an address under
`/_host` is then a `404` with a JSON error, code `NO_RECORD_HOST`, never
`index.html`. Serve the app folder, or use `pwf dev`.

The folder is served as a static host serves it: a path is its file or its
folder's `index.html` (a page's own document); a page path no file answers is
the folder's `404.html`, with status 404 — or, for a folder without one (a
hash-routed app, or a build from before 3.4), `index.html` with a
`<base href="/">`. A missing asset is a 404. Headers declared in the
folder's `_headers` file (such as the app's Content Security Policy) are sent
with the files they match. Runs until Ctrl+C.

### Cross-origin requests (`--cors`)

By default `pwf run` and `pwf dev` answer their own origin only: no
`Access-Control-*` header is sent and a preflight (`OPTIONS`) is a `405`. To
load the app, or call its local host, from a page on another origin — a site
that embeds it, a front end on its own dev server — name that origin:

```console
$ pwf run . --cors http://localhost:3000 --cors https://preview.example.com
```

Each value is one exact origin, `scheme://host[:port]`, as a browser writes it
in `Origin`. `*`, `null` and anything with a path are refused.

| Request | Answer |
|---|---|
| The app's files (shell, blocks, engines, manifest, receipts, media), `Origin` named | `Access-Control-Allow-Origin: <that origin>`. Preflight: `204`, methods `GET, HEAD`; of the headers it asks for, only `Cache-Control`, `Pragma`, `If-None-Match`, `If-Modified-Since` and `Range` are granted. |
| The local host (`/_host/…`), `Origin` named | `Access-Control-Allow-Origin: <that origin>`. Preflight: `204`, methods `GET, POST, PATCH, DELETE`; of the headers it asks for, only `Content-Type`, `Authorization`, `X-App-Session` and `X-Pwapp-Request` are granted. |
| Any other origin, or no `Origin` | As without `--cors`. |

Every answer under `--cors` carries `Vary: Origin`, and none carries
`Access-Control-Allow-Credentials`. That is what keeps the local host safe to
open: it signs in anyone who asks, so a wildcard would let any page you visit
read (under `pwf dev`, change) the records. Only an origin you name can, and
only with a token it holds and sends itself (`X-App-Session` or
`Authorization: Bearer`) — the host's sign-in cookie never crosses origins,
and its cookie addresses still require `X-Pwapp-Request: 1`. Under `--cors`,
`pwf run` leaves out any `Access-Control-*` header the build's `_headers`
declares; without it they are sent as before.

## `pwf migrate`

```text
pwf migrate blocks [dir] [--check] [--json]
```

| Argument / option | Meaning |
|---|---|
| `dir` | A pack or app folder. Default: the current folder. Every block folder under it (a `manifest.json` of kind `block` beside its entry) is read. |
| `--check` | Report only; exit `1` when a manifest would change. |
| `--json` | Print the raw result per block. |

Moves each block's zod schema into its manifest, as engine 3.0 asked. For
each block it reads the props schema (the definition's schema, or a
`*PropsSchema` export), the manifest's `definition.props` and the
component's literal fallbacks (`props.x ?? <literal>`, a destructuring
default), reports every disagreement (only-in-schema, only-in-manifest,
type, default, enum, required, constraint, type-string, unrepresentable) and
writes the merged `definition.props`. Only module-level code of the block
runs: React and the engine are inert stand-ins.

## `pwf mcp`

```text
pwf mcp [--auth-url <url>] [--api-url <url>]
```

| Option | Meaning |
|---|---|
| `--auth-url <url>`, `--api-url <url>` | The PhiWebs auth service and market API, for a pack id (as for [`pwf login`](#pwf-login)). |

Runs a local [Model Context Protocol](https://modelcontextprotocol.io) server
on stdin/stdout, so an AI coding tool can create and check PWFabric apps with
the same functions the commands use. It works in any MCP client: everything
the client needs comes from the server itself — its instructions, each tool's
description, and each answer, which ends with the natural next step. It needs
no account and no network.

| Tool | What it does |
|---|---|
| `pwf_create_app` | `pwf create`: a new app folder on the foundation shipped with `pwf` (leave `foundation` out), or on a foundation `.pwpack`, folder or PhiWebs pack id you name |
| `pwf_create_pack` | `pwf create --pack`: a new, empty pack folder |
| `pwf_add_pack` | `pwf add`: install a `.pwpack`, a pack folder, or a PhiWebs market pack id `@pwpack/<handle>/<name>[@<version>]` such as `@pwpack/phiwebs/widgets` (signed in, licensed) and pin it. The foundation ships with `pwf`: an app made with `pwf_create_app` already pins it |
| `pwf_add_block` | `pwf add block`: a new block of the folder's own |
| `pwf_add_connection` | `pwf add connection`: declare a connection to an outside API and, with `page`, `source` and `path`, a page source that reads through it; never a secret |
| `pwf_describe_project` | Read-only: the folder's pages, pinned packs, and the blocks (type, prop names, purpose) and themes they offer |
| `pwf_describe_block` | Read-only: one block by `type` — the pack it comes from, every prop with its JSON schema, default and description, whether it takes children, its full `knowledge`, and (since 5.3.0) the `ui.*` words it reads of the app and when, as `messages`. An unknown type is `UNKNOWN_BLOCK_TYPE`, naming close matches |
| `pwf_validate` | `pwf validate`: every finding with its code and path |
| `pwf_build` | `pwf build`: the static pwapp |
| `pwf_pack` | `pwf pack`: the deterministic `.pwpack` |

Every tool takes `projectDir`, an absolute path, and writes only inside it. A
failure comes back as a tool error with its code and how to fix it. No tool
starts a server: preview with `pwf dev` in a terminal. The foundation
(`@pwpack/foundation`, Apache-2.0) ships with `pwf`, so `pwf_create_app`
needs no sign-in and no network. Only a PhiWebs pack id reaches the network:
the PhiWebs packs (`@pwpack/phiwebs/<name>`) are proprietary products of the
PhiWebs Market, downloaded with the session of `pwf login` when your
organisation is licensed for them.

Add it to your client. With `pwf` installed globally the command is `pwf`
with the argument `mcp`; without it, use `npx` as below (it installs
`@pwfabric/cli` from npm, so it runs the current release, 5.6.0).

**Claude Code**

```sh
claude mcp add pwfabric -- npx -y @pwfabric/cli mcp
```

**Cursor** — `.cursor/mcp.json` in the project (or `~/.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "pwfabric": { "command": "npx", "args": ["-y", "@pwfabric/cli", "mcp"] }
  }
}
```

**VS Code** — `.vscode/mcp.json` in the project:

```json
{
  "servers": {
    "pwfabric": { "type": "stdio", "command": "npx", "args": ["-y", "@pwfabric/cli", "mcp"] }
  }
}
```

**Gemini CLI** — `~/.gemini/settings.json` (or `.gemini/settings.json` in the project):

```json
{
  "mcpServers": {
    "pwfabric": { "command": "npx", "args": ["-y", "@pwfabric/cli", "mcp"] }
  }
}
```

On Windows, a client that does not run commands through a shell needs
`"command": "cmd", "args": ["/c", "npx", "-y", "@pwfabric/cli", "mcp"]`.

### What `pwf mcp` no longer serves

Up to 4.0, `pwf mcp` also forwarded the PhiWebs studio's tools and a
`phiwebs_sign_in` tool, and offered `--local-only`, `--server` and `--studio`.
From 4.1.0 `pwf mcp` serves only the local `pwf_*` tools; the studio tools,
`phiwebs_sign_in`, `pwf_publish_pack` and those options are gone. Only a
PhiWebs pack id (`pwf_add_pack`, `pwf_create_app`) reaches the network, with
the session of `pwf login`.

The server is also a library entry, `@pwfabric/cli/mcp`
(`createPwfMcpServer`, `serveStdio`, `TOOLS`), loaded only when used, so the
other commands never load the MCP SDK.

## `pwf login`

```text
pwf login [--auth-url <url>] [--api-url <url>] [--no-browser]
```

| Option | Meaning |
|---|---|
| `--auth-url <url>` | The PhiWebs auth service. Default `https://auth.phiwebs.com`, or `PWF_AUTH_URL` when set. |
| `--api-url <url>` | The PhiWebs market API. Default `https://api.phiwebs.com`, or `PWF_API_URL` when set. |
| `--no-browser` | Print the sign-in address without opening a browser. |

Signs in to the PhiWebs platform with OpenID Connect: `pwf` discovers the auth
service's endpoints, then runs the authorization code flow with PKCE (S256) as
the client `pwf-cli`, with a `state` it checks, and receives the answer on
`http://127.0.0.1:<port>/callback` (a random free port). The tokens are for
the market, the resource `urn:phiwebs:market`. It asks for `openid`, `email`,
`packs:read`, `licences:read` and `downloads:read` (and `offline_access`,
where the server offers it).

A session already saved is ended first, as `pwf logout` ends it: its tokens
are revoked and deleted, so signing in again never leaves an earlier session
behind. `pwf login` refuses a token that is not for the market (for example the
read-only token of the account panel) with `TOKEN_AUDIENCE` and saves nothing.
The access token is refreshed when it expires, and the session is bound to
its market API (`API_MISMATCH` otherwise: sign in with `--api-url`).

The tokens are saved in your config folder — `%APPDATA%\pwfabric` on
Windows, `$XDG_CONFIG_HOME/pwfabric` or `~/.config/pwfabric` elsewhere — in a
file only you can read. The auth service and the API must be https; plain
http is accepted only on a loopback host.

A session made by an earlier `pwf` is not read: run `pwf login` again.

## `pwf logout`

```text
pwf logout [--auth-url <url>]
```

Revokes the refresh and access tokens at the auth service, then deletes the
saved session.

## `pwf whoami`

```text
pwf whoami [--auth-url <url>]
```

Shows the e-mail and the organisation of the saved session, read from its
tokens (refreshed first when they have expired). Exits `1` when there is no
session.

## `pwf outdated`

```text
pwf outdated [--dir <app>] [--json] [--auth-url <url>] [--api-url <url>]
```

Needs [`pwf login`](#pwf-login). For each pinned pack whose id is
`@pwpack/<name>` or `@pwpack/<handle>/<name>`, asks the market for its
versions and prints the pinned version, the newest version, and the newest
version your organisation's licence covers. A pack the market does not know (a
local one) is said so. `--dir` is the app folder (default: the current folder);
`--json` prints the rows as data.

## `pwf update`

```text
pwf update [<pack id>] [--check] [--dir <app>] [--json] [--auth-url <url>] [--api-url <url>]
```

Needs [`pwf login`](#pwf-login). Moves each pinned market pack that is behind
to the newest licensed version this engine can run: it walks down the licensed
versions when the newest does not run on this engine, and says why when none
does (naming the runtime the newest needs). The build is downloaded and checked against its sha256, then passed
through the checks of [`pwf upgrade`](#pwf-upgrade) (whether it runs on this
engine, judged by its `runtime`, or by its `engines.pwfabric` range only when
it declares no runtime; whether its major changed, the blocks
and props it no longer has and the receipts that still use them, its
CHANGELOG). A build that runs on this engine is re-pinned as `pwf add`
installs it; one that does not is reported and the pin stays. `<pack id>`
updates only that pack; `--check` reports and pins nothing.

## `pwf licence verify`

```text
pwf licence verify <file> [--key <pem file>] [--api-url <url>]
```

Checks the Ed25519 signature of a `phiwebs-licence/1` file (from your PhiWebs
account) and shows its organisation and grants: each pack, and the date until
which its versions are covered. Without `--key` the market's public key is
fetched once from `<api>/.well-known/licence-public-key` and kept in your
config folder, so later checks are offline; with `--key <pem file>` (the
market's public key, SPKI PEM) it needs no network at all. Exits `1` when the
signature does not match.

## After the app exists (3.5)

The commands below change an app folder (`media`, `locale`, `page`,
`records`, `upgrade`) or look at a build (`check`, `compare`, `shoot`), and
`doctor` says what pwf runs with. All work without an account and without a
network, except a download `pwf media add` is asked for; `check --hydration`
and `shoot` need Playwright, an optional peer (`npm i -D playwright`, then
`npx playwright install chromium`), and say so when it is missing. Each
prints its full usage with `--help`, as below.

## `pwf media`

```text
pwf media add <file|https-url>... [--name <file>] [--alt <text>] [--source <url|generated|uploaded|provided>]
              [--licence <id>] [--decorative] [--dir <project>] [--json]

  <file>         an image on disk; one already in media/ (a picture the app
                 drew there) is recorded where it is, not copied
  <https-url>    an image to download (https only; nothing is sent but the GET)
                 Several may be given (pwf media add media/*.svg --source
                 generated); --name and --alt then do not apply
  --name <file>  the name under media/ (default: the file's or the URL's own;
                 an extension is added when it has none)
  --alt <text>   what the image shows, written as the declaration's purpose
  --source <..>  where it came from: an address (provenance "origin"; a
                 download records its URL by itself) or one of generated,
                 uploaded (default), provided (provenance "source")
  --licence <id> the licence it may be used under (an SPDX id or free text)
  --decorative   the image is ambience, not content (declaration "decorative")
  --dir <path>   the app or pack folder (default: the current folder)

The bytes decide the type: PNG, JPEG, GIF, WebP, AVIF or SVG, and the name's
extension must agree (MEDIA_TYPE_MISMATCH). An SVG must be a plain picture
(MEDIA_SVG_UNSAFE, never rewritten): it is parsed, and a DOCTYPE or entity,
a processing instruction, an element outside the SVG picture elements
(script, foreignObject, image, feImage, any prefixed element), an on…
attribute, an href that is not #id, a url(…) that is not url(#id), an
animation of href or on…, or CSS with expression(, @import or an escape is
refused — the screen pwf validate applies to media/ and public/ SVGs. At most 20971520 bytes
(MEDIA_TOO_LARGE).

Writes media/<name>, its entry in media/provenance.json ({ path, hash,
source, createdAt, license?, origin? }, pwpack-format §1.3; an address is
recorded and printed as origin and path only: its query and fragment, where
a signed address keeps its token, are dropped, and an address with a user
name or password is refused) and, in an app,
app/media/<key>.json ({ kind: "image", origin, file, purpose? }); a receipt
names the image as pwpack/media/<name>. The same bytes again change nothing
but what the flags set (createdAt is kept); other bytes under a name already
taken are refused (MEDIA_NAME_TAKEN).
```

## `pwf locale`

```text
pwf locale add <lang> [--default <lang>] [--dir <app>]
pwf locale status [--json] [--dir <app>]

  <lang>            a BCP 47 tag: en, de, pt-BR
  --default <lang>  the language the app is written in now, when app/plan.json
                    names no "locale" (first add only)
  --dir <path>      the app folder (default: the current folder)

add: puts <lang> in app/plan.json "locales" and writes
app/messages/<lang>.json with every id of the default locale's catalogue, each
"" to fill in (ids it has already are kept). The first add on a
single-language app converts it (envelope §2.3): "locales" and
"defaultLocale" (its "locale") are written into the plan, and its flat
"messages" move to app/messages/<default>.json. Refused, with nothing written,
when the language would break the address rules (APP_ADDRESS_CONFLICT: a page
key starting with its prefix, two locales with one prefix). Again with the
same language: adds only the ids its catalogue lacks.

status: per locale, the default's ids its catalogue lacks and the ids it
leaves empty (both fall back to the default's words, MESSAGES_LOCALE_MISSING),
the pages whose address it translates (a receipt's "path") and the pages with
a receipt of their own (<key>.<lang>.receipt.json). Exit 0; --json prints the
same as data.
```

## `pwf page`

```text
pwf page add <key> [--title <text>] [--pattern <name|pack id/name>] [--slot NAME=value]...
              [--id <prefix>] [--path <lang>=<segments>]... [--layout false] [--dir <app>]

  <key>            the page key: lower-case words joined by - or ., folders by /
                   (pricing, docs/intro); its address and its receipt's path
  --title <text>   the page's title
  --pattern <ref>  a pattern atom to build the page from: <name> (the app's own
                   atoms/patterns/, then its pinned packs), or <pack id>/<name>
  --slot NAME=value
                   a value for one of the pattern's slots (repeat for each);
                   JSON when it reads as a list, object, number, boolean or null
  --id <prefix>    the pattern's id prefix ({{ID}}; default: the key's last segment)
  --path <lang>=<segments>
                   the page's address in one locale (receipt "path"); repeat per
                   locale, for an app with locales only
  --layout false   draw the page without the app's layout (receipt "layout": false)
  --dir <path>     the app folder (default: the current folder)

Writes app/surfaces/<key>.receipt.json and appends <key> to pwpack.json
app.surfaceOrder; when app/plan.json lists its pages ("surfaces"), an entry
for the new page too (status applied). A pattern is applied as
pattern-format §4 says: every required slot needs a value (PATTERN_SLOT_MISSING
lists each with its description — none is invented), an optional slot left
out leaves out the prop or member it fills (the pattern's own default), and
its wiring goes into the
page's data configuration: the receipt's persistence and entities entries,
engine services, not atoms of a pack. Refused,
writing nothing: a key that exists (PAGE_EXISTS), one named like a folder of
the served app (PAGE_KEY_RESERVED), and addresses that break the rules of
envelope §2.3 (APP_ADDRESS_CONFLICT: a path another page has, a locale
prefix, a key ending in .<lang>).
```

## `pwf upgrade`

```text
pwf upgrade [--check] [--from <.pwpack|folder>]... [--to <pack id>@<version>] [--dir <app>] [--json]

  --from <path>  a newer pack build: a .pwpack, a pack folder, or a folder
                 holding several (repeatable)
  --to <ref>     upgrade only this pack, to exactly this version
  --check        report only; change nothing
  --dir <path>   the app folder (default: the current folder)

pwf upgrade looks at no registry: the newer builds are the ones --from
names. Packs of the PhiWebs market are checked with `pwf outdated` and
moved (with these same checks) by `pwf update`. For each pinned pack with a newer
build: whether it runs on this engine (its runtime, or engines.pwfabric
when it declares no runtime), whether its major
changed, the blocks, props (definition.props) and patterns the pinned build
has and the newer one does not, with the receipts that still use them (e.g.
a navbar's sticky), and the build's CHANGELOG.md between the two versions
when it carries one. What pwf cannot know is said so: a changed default, a
renamed enum value or a new behaviour shows only in a changelog.

Without --check each pack is re-pinned to its newest build this engine runs
(or the --to version), as `pwf add` installs it (cache, pin, requires
^<major>.0.0). Exit 1 when --to names a version that cannot be used.
```

## `pwf check`

```text
pwf check [out] [--links] [--weight] [--hydration] [--budget <KB>] [--app <dir>] [--widths <px,…>] [--origin <url>] [--json]

  out            the built pwapp: a folder with index.html, an app folder (its
                 .pwf/out) or a .pwapp (default: the current folder)
  --links        every internal href, src and srcset of every page document
                 names what the build serves: a file, a page's document, a
                 hash route or per-locale address of the app, or a _redirects
                 rule landing on one; relative links resolve against <base href>.
                 A link to a file the build does not hold (/feed.xml, no page
                 of that name) is listed apart, "not in the build, must come
                 from the server", with a count: no failure (since 5.3.0)
  --weight       each page document with the scripts, styles, preloads and
                 images it names, raw and gzipped, against --budget; a
                 video or audio file it does not autoplay or preload is
                 listed apart, not counted (its poster is)
  --budget <KB>  the gzipped weight a page may have (default 500)
  --hydration    open every painted page in Chromium and check that hydration
                 adopts the first frame (the engine's hydration check). Needs
                 Playwright beside the app or pwf (an optional peer); without
                 it pwf says how to install it and exits 1. A page that
                 draws the not-found page where it was expected fails
  --app <dir>    the app folder the build was made from, for --hydration to
                 serve its records and sign-in (found by itself when the build
                 lies inside the app folder, .pwf/out or any other). The check's
                 browser reaches this machine only
                 An app that requires sign-in has no static first paint: its
                 hydration check is reported "skipped" (status "skipped" in
                 --json, with the reason), never as a pass
  --widths <px>  window widths for --hydration (default 390)
  --origin <url> the app's public origin: absolute links on it count as internal
  --json         the result as data

Without --links, --weight or --hydration: links and weight. Links to other
origins are not followed (pwf makes no network request). Under --hydration a
build made with --base other than / is served at the root, so its addresses
do not match: check such a build without --base. Exit 1 when a link is
broken, a page is over budget or a page fails hydration.
```

## `pwf compare`

```text
pwf compare <old> <new> [--json]

  <old>, <new>  two built pwapps: folders with index.html, app folders (their
                .pwf/out) or .pwapp archives

An address is a page in every locale (its document under path routing, its
#/ route under hash routing), a media file (pwpack/media/…) or a public
file. One the old build has and the new one does not is MISSING, unless the
new build's _redirects sends it to something the new build serves or to
another site. A hash route cannot be redirected by a host. Exit 1 when any
address is missing, so a build that would break links people kept can stop
a release. (Keep a copy of the published build to compare against: build
into another folder with pwf build --out.)
```

## `pwf records`

```text
pwf records import <type> <file.csv|file.json> [--replace] [--format csv|json] [--dir <app>]
pwf records export <type> [--format csv|json] [--out <file>] [--dir <app>]

  <type>          an entity's typeId in app/definitions/entities.json
  --replace       import: the file's records replace all of app/content/<type>.json
                  (default: they join them; a record with an id the file has
                  already replaces that record)
  --format        csv or json (default: by the file's extension; export: json)
  --out <file>    export: write to a file instead of printing

The records are the app's content, app/content/<type>.json ({ "data": [ … ] },
data-protocol §6.1). Import reads CSV (RFC 4180: a header row naming the
fields, "…" quoting, "" for a quote) or JSON (a list, or { "data": [ … ] }),
and checks every record against its entity as a session server would: no
field the entity does not declare, each value of its field's type (a CSV
cell becomes a number or a boolean when the field is one; an empty cell is no
value), required fields set, an id that is a UUID (one is made when absent)
and given once. One problem and nothing is written; each is listed with its
row. Export writes id, every declared field and createdAt/updatedAt; a CSV
text cell starting with =, +, -, @, a tab or a carriage return gets a
leading ' so a spreadsheet does not run it (import takes the ' off again).
```

## `pwf doctor`

```text
pwf doctor [dir] [--online] [--json]

  dir        the app or pack folder (default: the current folder)
  --online   also ask PhiWebs who the session belongs to (pwf whoami), when
             signed in; without it pwf doctor reads files only
  --json     the report as data

Prints the pwf and engine versions and Node's; for a pwpack folder, its
engines.pwfabric range and each pinned pack — cached in .pwf/packs, its
content hash the pin's, its own engines.pwfabric admitting this engine —
with the command that fixes each problem (PIN_NOT_CACHED: pwf add;
RUNTIME_CONTRACT_EXCLUDED / ENGINE_RANGE_EXCLUDED: the runtime to write, or pwf upgrade); for an app also
its routing (the last build's router, the plan's origin, redirects and
header rules), its languages and its font files (media/fonts). Then whether
pwf is signed in to PhiWebs, read from the saved session without a network
request. Exit 1 when anything is an error.
```

## `pwf shoot`

```text
pwf shoot [out] [--path <address>]... [--widths 390,1440] [--theme light,dark] [--locale <lang>]
          [--out <dir>] [--json]

  out              the built pwapp (a folder with index.html, an app folder
                   or a .pwapp; default: the current folder)
  --path <addr>    an address to shoot, from the base: /pricing/, #/pricing,
                   /pricing/?id=3 (repeatable; default: every page)
  --widths <px>    window widths (default 390,1440)
  --theme <list>   light, dark or light,dark: the colour scheme the browser
                   reports (default light)
  --locale <lang>  every page of one locale, in an app with locales
  --out <dir>      where the PNGs go (default: <app>/.pwf/shots, else ./shots)

Serves the build as pwf run does (an app's records read-only), opens each
address in Chromium and writes one full-page PNG per address, width and
scheme: <page>@<width>[-<theme>].png. Needs Playwright beside the app or pwf
(an optional peer); without it pwf says how to install it and exits 1.
```

Source: `packages/cli/src/commands/*.ts` (each command's
`usage`), `packages/cli/src/args.ts` (option parsing),
`packages/cli/src/mcp/` (the MCP server), `packages/cli/src/phiwebs/`
(signing in and the market).
