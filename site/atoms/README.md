# atoms/

This app's own reusable parts. The app is composed from the foundation pack
pinned in `pwpack.json`; besides its theme (`appearance/theme-pwfabric`) it
has blocks of its own under `blocks/site/`: `navbar-style` (the navbar's
logo, brand size, centred links and the search folded into an icon, as one
stylesheet), `landing-style` (the landing pages' glass panels and waves),
`hero-heading` (a landing page's large two-ink heading), `terminal` (a
terminal window with commands and their output) and `doc-nav` (a landing
page's documentation menu card).

Add a block as `atoms/blocks/<category>/<name>/component.tsx` with a
`manifest.json` next to it; see the pwpack format and block manifest
documents of the PWFabric specification for every atom family.

This README is documentation, not an atom: it travels with the pack and
validation notes it as such (DOC_FILE).
