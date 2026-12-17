---
title: AI development
description: Building PWFabric apps with an AI coding tool — the local MCP server pwf mcp, apps written as checkable JSON, the knowledge every block carries, and the llms.txt files a build writes.
updated: 2026-12-18
---

# AI development

A PWFabric app is a folder of JSON documents with a published schema, and
every block says in data what it is for. That makes an app something an AI
coding tool can write, check and repair with the same tools a person uses.

## `pwf mcp`

`pwf mcp` runs a local [Model Context Protocol](https://modelcontextprotocol.io)
server on stdin and stdout, so an AI coding tool can create and check
PWFabric apps with the same functions the `pwf` commands use. It works in any
MCP client, and the model is the one your client already runs. The server
needs no account and no network: `pwf_create_app` stands a new app on the
foundation that ships with `pwf`. Only installing a PhiWebs pack by its id
reaches the network, with the session of `pwf login`.

| Tool | What it does |
|---|---|
| `pwf_create_app`, `pwf_create_pack` | A new app folder on the foundation pack (the one shipped with `pwf` unless another is named), or a new, empty pack folder |
| `pwf_add_pack`, `pwf_add_block`, `pwf_add_connection` | Install and pin a pack, add a block of the folder's own, declare a connection to an outside API (never a secret) |
| `pwf_describe_project` | The folder's pages and pinned packs, and the blocks and themes they offer |
| `pwf_describe_block` | One block in full: every prop with its JSON schema, default and description, whether it takes children, and its `knowledge` |
| `pwf_validate` | Every finding, with its code and path |
| `pwf_build`, `pwf_pack` | The static pwapp, and the deterministic `.pwpack` |

Every tool takes `projectDir`, an absolute path, and writes only inside it. A
failure comes back with its code and how to fix it. With `npx`, the server
command is `npx -y @pwfabric/cli mcp`; for example, in Claude Code:

```sh
claude mcp add pwfabric -- npx -y @pwfabric/cli mcp
```

`npx` runs the latest stable release from npm, 4.4.0, until 5.0 is
published there; the tools above are 5.0's.

The setup for Cursor, VS Code and Gemini CLI is on the
[CLI page](/cli#pwf-mcp).

## Apps a tool can check

Every document of an app has a format in the [specification](/specification),
and where the format is data, a JSON Schema (2020-12). `pwf validate` reports
each finding with a code and the path it is about, so a tool can fix
its own output and run the check again until it reports 0 errors.

## Knowledge in every block

A block's `manifest.json` carries `knowledge`, which is what a composer, a
person or a model, reads to choose the block:

| Member | Meaning |
|---|---|
| `purpose` | One sentence: what the block does |
| `useCases` | Situations that should reach for it |
| `composesWith` | Blocks and capabilities that pair well with it |
| `antiPatterns` | When not to use it |

An atom without complete knowledge must not be published. Patterns carry the
same four members. `pwf_describe_block` returns a block's knowledge with its
props. See the `block-manifest` document of the
[specification](/specification).

## `llms.txt` for a built app

When `app/plan.json` declares the app's public `origin`, `pwf build` writes
[`llms.txt`](https://llmstxt.org) (every page with its title and description)
and `llms-full.txt` (every page's words as text) beside `sitemap.xml`. See [`pwf build`](/cli#pwf-build).
