---
title: Integrations
description: Where a PWFabric app runs and what it connects to — any static host, a page you already have, your own API, records server and identity provider, React, and AI coding tools.
updated: 2026-12-17
---

# Integrations

What a PWFabric app can be served from and connect to with the released
packages. Each row links to the page that documents it.

| Integration | How | Read more |
|---|---|---|
| Any static host | `pwf build` writes a folder that runs on anything that serves files, with no Node process | [Self-hosting](/self-host) |
| Your own machine | `pwf run` serves a built app folder or a `.pwapp` | [`pwf run`](/cli#pwf-run) |
| A page you already have | `mountApp` mounts an app into an element of your page; the renderer alone is `@pwfabric/runner/embed` | [Mounting apps into a page](/self-host#mounting-apps-into-a-page) |
| A host that shows several apps | `pwf build --out-app` writes an app folder with `app.json`; the runner's app library lists, checks and opens such apps | [Mounting apps into a page](/self-host#mounting-apps-into-a-page) |
| An outside API | `pwf add connection` declares the API's origin and the kind of credential it takes; the credential itself is never written into the app | [`pwf add connection`](/cli#pwf-add-connection) |
| Your own records server | The app reads and writes records through the data protocol | [Data and receipts](/self-host/data) |
| Your identity provider | An external OAuth 2.1 / OIDC issuer (the runner runs the PKCE flow), or a session server you run | [Visitor sign-in](/self-host/session) |
| AI coding tools | `pwf mcp`, a local MCP server | [AI development](/ai) |

## Static hosts

A static app needs only a host that serves files. Built with
`--router path`, every page has a document of its own and an unknown address
is answered with `404.html`, so the app runs as it is on any static host; see
[Routing on a static host](/self-host#routing-on-a-static-host). A built app
carries a copy of the runner, and putting it into production is production
use of the engine: see [Licensing](/licence).

## Servers

A static app makes no request beyond its own files. An app that has data or
gated pages talks to a server through two documented protocols, and the
server's address comes from the app's own files, so any implementation will
do:

- the [data protocol](/self-host/data), for records;
- the [session protocol](/self-host/session), for visitor sign-in.

The normative versions are the `data-protocol` and `session-protocol`
documents of the [specification](/specification), with `hosting-security`
for what the host itself must do.

## Front-end stack

The packages are written for React 19, and the renderer also accepts
React 18. Anything that can render React can render a PWFabric page.
Adapters for other frameworks are not part of the engine. The packages are ES
modules only.
