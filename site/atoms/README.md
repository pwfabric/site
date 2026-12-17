# atoms/

This app's own reusable parts. The app is composed from the foundation pack
pinned in `pwpack.json`; besides its theme (`appearance/theme-pwfabric`) it
has two blocks of its own: `blocks/site/navbar-style` (the navbar's logo
centred, its dark-ground logo, and a wider search field, as one stylesheet)
and `blocks/site/hero-heading` (a landing page's large h1, its closing words
in the accent colour).

Add a block as `atoms/blocks/<category>/<name>/component.tsx` with a
`manifest.json` next to it; see the pwpack format and block manifest
documents of the PWFabric specification for every atom family.

This README is documentation, not an atom: it travels with the pack and
validation notes it as such (DOC_FILE).
