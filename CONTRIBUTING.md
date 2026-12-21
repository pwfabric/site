# Contributing

Fixes to the text are welcome: edit the page in `content/`, run
`pnpm content` and `pnpm validate`, and open a pull request into `main`.

- The site documents what is released on npm. A page that describes a change
  waits for the release that has it.
- One change per pull request. Commit messages are not checked; a title
  in the style of [Conventional Commits](https://www.conventionalcommits.org/)
  (`fix:`, `feat:`, `docs:`) is welcome.
- CI must be green: the receipts match `content/` (`pnpm check:content`),
  the app validates with 0 errors, the site builds, and the sitemap, llms
  and CNAME checks pass.
- Questions about the engine itself belong in
  [pwfabric/pwfabric issues](https://github.com/pwfabric/pwfabric/issues).

By contributing you agree that your contribution is licensed under the
Apache License 2.0, as the rest of this repository.
