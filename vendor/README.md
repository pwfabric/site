# vendor/

The packs this site pins, kept here so the build needs no download.

- `foundation-3.7.2.pwpack` — `@pwpack/foundation` 3.7.2, the last release of
  that pack under the Apache License 2.0. Its `LICENSE` and `NOTICE` (Lucide
  icons, ISC; five Feather-derived icons, MIT) are inside the archive.
  `foundation-3.7.2.pwpack.sha256` is the digest it was released with;
  `pnpm packs` refuses an archive that differs from it.

Later foundation releases are PhiWebs packs, installed from a PhiWebs
workspace; this site stays on the Apache release.
