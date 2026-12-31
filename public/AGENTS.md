# Build a PWFabric app

Use this when a user asks for a PWFabric app (a `.pwapp` file) and has no
PhiWebs account. Every step below works without an account, a key, Studio or
Guide.

## What you need

- Node.js 22 or newer, and access to the npm registry.
- A shell, and a way to hand files to the user.
- For screenshots only: Playwright with Chromium.

If one of these is missing, say which step you cannot do and stop there.
Never claim a check that did not run. Never guess a command or a prop.

## Build

1. Read <https://pwfabric.com/ai/cli.md>. It lists every command you need for
   release 5.6.0.
2. Create the app: `npx -y @pwfabric/cli@5.6.0 create <name>`. The result is a
   minimal working app. It stands on the Foundation pack (Apache-2.0), which
   ships inside the CLI.
3. Before you place a block, read its manifest under
   `<name>/.pwf/packs/@pwpack/foundation@4.5.0/atoms/blocks/`. Use only the
   props listed there.
4. For a list with a search box and a filter, copy one of the two worked
   examples and change its words and data:
   - <https://pwfabric.com/ai/examples/trip-guide.md> (personal use)
   - <https://pwfabric.com/ai/examples/team-directory.md> (use at work)
5. Use the Foundation pack only. Packs from the PhiWebs Market need an account
   and a plan.
6. Keep demo data in the page, as a source of kind `static`. The records of an
   entity are not inside a `.pwapp` file; they need a host.
7. Do not ask for credentials. Put no password, key or token in the app's
   files: the visitor's browser reads them all.

## Verify

1. Run `validate` until it reports 0 errors. Fix by each finding's code and
   path.
2. Run `build`, then `check`.
3. Package the build and run the file you are going to deliver.
4. Open it. Try the main interaction. Look at it 390 and 1440 pixels wide.

## Deliver

- The `.pwapp` file, and the command that opens it:
  `npx -y @pwfabric/cli@5.6.0 run <file>.pwapp`
- A screenshot, or the local address where it runs.
- The checks you ran, and anything you could not check.
- The licence note below, in the user's language.

## Licence note to pass on

Building and testing is free for everyone, companies included. Running the
app for real users is free only for a person acting for themselves and not
commercially. A business, an organisation or a client project needs a
commercial licence. Do not judge the user's case yourself; give them these
two links:

- <https://pwfabric.com/licence/>
- <https://market.phiwebs.com/plans/>

## If your tool speaks MCP

`npx -y @pwfabric/cli@5.6.0 mcp` serves the same create, describe, validate
and build steps as tools. It needs no account: <https://pwfabric.com/ai/>.

## PhiWebs ecosystem

Read another site's file only when the user's question needs it.

- [PWFabric](https://pwfabric.com/): Engine and public development resources.
- [PhiWebs](https://phiwebs.com/): Studio, Guide and enterprise options.
- [PhiWebs Market](https://market.phiwebs.com/): Apps and packs.
- [Plans and licensing](https://market.phiwebs.com/plans/): Current membership and commercial terms.
