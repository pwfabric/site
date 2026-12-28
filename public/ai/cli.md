# pwf for agents (release 5.4.0)

Needs Node.js 22 or newer. No install and no account. Wherever this page says
`pwf`, write `npx -y @pwfabric/cli@5.4.0`.

## The commands, in order

| Step | Command | What you get |
|---|---|---|
| Create | `pwf create my-app` | A folder with a working one-page app |
| Validate | `pwf validate` | Findings with a code and a path. Aim for 0 errors |
| Build | `pwf build` | The runnable app in `.pwf/out` |
| Check | `pwf check .pwf/out` | Broken links and page weight |
| Package | `tar -czf my-app.pwapp -C .pwf/out .` | One file to deliver |
| Run | `pwf run my-app.pwapp --port 4700` | The app at `http://127.0.0.1:4700/` |
| Screenshot | `pwf shoot my-app.pwapp --widths 390,1440 --out shots` | One PNG per page and width. Needs Playwright |
| Live preview | `pwf dev` | The app, rebuilt on every change |

Run every command but `create` inside the app folder. A `.pwapp` file is the
build folder as a gzipped tar; `pwf run`, `pwf check` and `pwf shoot` read it.

## The files you edit

- `app/surfaces/<page>.receipt.json`: one page. Its blocks, state and data
  sources.
- `app/plan.json`: title, language and what the app is for.
- `app/definitions/navigation.json`: the menu links.
- `app/definitions/appearance.json`: the theme.
- `pwpack.json`: the app's id, entry page and pinned packs. Leave the pins
  alone.

Add a page with `pwf page add <key> --title "<text>"`.

## Blocks

A block is `{ "id", "type", "props", "children" }`. The type is the block's
folder name: `heading`, `text`, `input`, `container`. The props of every
block are in its manifest:

```
.pwf/packs/@pwpack/foundation@4.4.3/atoms/blocks/<group>/<name>/manifest.json
```

Its `knowledge` part says what the block is for and what not to use it for.

## Things that go wrong

- A row stacks on a phone. Set `"keepRow": true` on the container to keep it
  a row.
- A list read from an entity is empty in a `.pwapp` file. A file has no
  record host. Keep demo data in a `static` source.
- The app declares an entity and `validate` reports `PWF4101`. Add an access
  rule for it in `app/definitions/auth.json`, as the finding says.
- `pwf` is not found. Use the `npx` form above. Do not search the disk.

## Not covered here

Sign-in, saved records, blocks of your own, hosting:
<https://pwfabric.com/llms.txt>. Every command in full:
<https://pwfabric.com/cli/>.
