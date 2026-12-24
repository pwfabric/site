---
title: Contributing
description: How to contribute to PWFabric — where issues and pull requests go, which packages accept outside code, the rules for contracts, commits and tests, the specification and this site, and how to report a security issue.
updated: 2026-12-24
---

# Contributing

PWFabric is developed in public on GitHub. Issues and pull requests are
welcome, within the rules below; the full text is
`CONTRIBUTING.md` in each repository.

| Repository | What goes there |
|---|---|
| [`pwfabric/pwfabric`](https://github.com/pwfabric/pwfabric) | The engine packages: bugs, questions about a change, pull requests. The specification is its folder [`spec/`](https://github.com/pwfabric/pwfabric/tree/main/spec): the file formats and protocols, their JSON Schemas and conformance fixtures |
| [`pwfabric/site`](https://github.com/pwfabric/site) | This site: fixes to the text |

Questions and bugs go to the engine's
[issues](https://github.com/pwfabric/pwfabric/issues). Every page of this site
also has "Question? Give us feedback" and "Edit this page" links.

## Before you write code

Open an issue for anything larger than a fix, so someone can tell you whether
it already exists under another name or is about to be removed. A fix with a
failing test attached needs no issue.

## Which packages accept code

Merged contributions are licensed under the licence of the package they land
in, as its `LICENSE` file states.

| Packages | Licence | Outside code |
|---|---|---|
| `contracts`, `pack`, `cli`, the foundation pack (`packs/foundation`), the specification (`spec/`) | Apache-2.0 | Pull requests are welcome. By opening one you confirm you have the right to contribute the code and that it ships under the Apache License 2.0. |
| `core`, `runtime`, `runner`, `compiler` | BSL 1.1 | Not accepted until a contributor licence agreement is in place. Issues, bug reports with a reproduction, and discussion of a change are welcome; a maintainer writes the code. |

## The rules

- **`@pwfabric/contracts` is a promise.** Adding an optional field is a minor
  change. Renaming, removing or narrowing anything already published is a
  major change and ships with a migration path.
- **The engine renders apps.** It does not learn about accounts, plans,
  billing, tenants or marketplaces; a pull request that teaches it one of
  those is declined. Endpoints are configuration, never constants.
- **Tests.** A bug fix comes with the test that fails without it. A new
  capability comes with tests for what it does when its inputs are wrong. The
  renderer degrades rather than throws.
- **Commits.** Conventional Commits
  (`feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`), in the imperative
  mood. The body says what changed and why the change is safe.
- **One coherent change per pull request.** A migration is one change even
  when it touches many files.

## Running the engine repository

Node 22 and pnpm 10.

```bash
pnpm install
pnpm build
pnpm test
pnpm typecheck
pnpm lint
```

The specification is in `spec/`: `pnpm --filter @pwfabric/spec test` runs its
schema and fixture tests, `pnpm spec:conformance` the conformance checks and
`pnpm smoke:cli` the CLI smoke, each after `pnpm build`. A change of a
behaviour the specification describes changes `spec/` in the same pull request.

## This site

Edit the page in `content/`, run `pnpm content` and `pnpm validate`, and open
a pull request into `main`. The site documents what is released on npm: a
page that describes a change waits for the release that has it.

## Security

Report a vulnerability to
[`security@phimajor.com`](mailto:security@phimajor.com), never in a public
issue or a pull request. You get a reply confirming receipt within two working
days, and an assessment within ten working days. See `SECURITY.md` in the
engine repository.

## Conduct

The engine repository's `CODE_OF_CONDUCT.md` applies: argue about the work,
not the person, and say what you measured.
