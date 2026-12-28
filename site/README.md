# Bloodgraph Studio

[Open Studio](https://bloodgraph.dev/studio/) · [Edit the zoom example](https://bloodgraph.dev/studio/#fix-zoom) · [Architecture](../docs/diagrams/studio-web.braki.svg)

The homepage replays a simulated review. Studio builds the Braki visual editor
from [web/](../web/). Blood compiles the [interface](../web/blood/) and
[Braki compiler](../blood/wasm/) into separate WebAssembly modules.
Canvas and Code edit the same document. Unpaired drafts live in IndexedDB.

## Run from a project

Build the [Bloodgraph connector and Neoblood](../README.md#studio).
From a trusted directory run `bloodgraph edit --neoblood`. Keep the link
private. For an existing Studio tab, add `--no-open` and paste the link into
**Connect Neoblood**. Allow local network access if prompted.

Choose **Workspace check → Run → Save to project → Agent workspace**.
The five commands need no provider or project setup. Inspect each request in
Neoblood, then press `y` followed by Enter to approve or `d` to decline.
Press `e` and quit the editor with `:q` before requesting another review.
Stop the waiting bridge with Ctrl+C.

The agent workspace supports approved edits in a separate Git worktree.
Choose **Full Braki review** for questions, branches, loops or large graphs.
Approval there covers the entire run. Press `q` after the result to return
to the editor. Only the terminal knows the execution outcome.

**Review a change** needs Git, Codex and Claude Code. **Fix terminal zoom**
uses the native `opencode()` step. In **Resize behavior**, set a model or
keep the configured default. The sample asks for a proposal. To apply a change,
use [the approval example](../examples/opencode-edit.braki). Only run these in a trusted checkout with configured
providers. Commands use local privileges. Agent prompts can send project
data to a provider and incur charges.

## Build and test

Use the [web prerequisites](../web/README.md) with Blood 0.0.25 on PATH.
From the repository root run

```sh
(cd blood && blood pkg fetch)
npm --prefix web ci
npm --prefix web test
node site/build.mjs
python3 -m http.server 18472 --directory site/public --bind 127.0.0.1
```

In another terminal install Playwright. Set `CHROME` for an existing
Chromium executable or use the install command below.

```sh
npm install --prefix site --no-save --package-lock=false playwright@1.61.1
site/node_modules/.bin/playwright install chromium
node site/smoke.mjs http://127.0.0.1:18472/
node site/integration.mjs
```

The integration test requires tmux and the matching `bloodgraph`, `braki`
and `neoblood` binaries on PATH. It uses a temporary folder, approves the
local example and declines a second review. Use the local build you control.
Add `--capture` to the local smoke test to refresh the homepage social preview.

## Publish

Rebuild before publishing. Only `site/public/` is deployed. Generated
`studio/` assets are ignored by Git. The `www` editor uses the canonical
origin for browser drafts and exact-origin local pairing.

```sh
node site/build.mjs
wrangler deploy --dry-run --config site/wrangler.jsonc
wrangler deploy --config site/wrangler.jsonc
node site/smoke.mjs
node site/smoke.mjs https://www.bloodgraph.dev/
```
