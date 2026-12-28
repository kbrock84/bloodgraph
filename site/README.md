# Bloodgraph website

[Homepage](https://bloodgraph.dev/) · [Studio](https://bloodgraph.dev/#studio) · [Replay diagram](../docs/diagrams/site.braki.svg)

Cloudflare serves `public/` as static assets. The eight nodes replay a
simulated terminal fix. Selecting a node shows its work. The last stage
lets you inspect the illustrative diff and approve or decline it. Reloading
resets the page. All actions stay in the browser. The Braki editor in
[web/](../web/) and the native CLI have separate builds.

## Preview and check

From the repository root, start a local server.

```sh
python3 -m http.server 18472 --directory site/public --bind 127.0.0.1
```

In a second terminal, run the browser checks. Only the checks need Node
and Playwright. Set `CHROME` to use an existing Chromium executable instead
of installing a browser.

```sh
npm install --prefix site --no-save --package-lock=false playwright@1.61.1
site/node_modules/.bin/playwright install chromium
node site/smoke.mjs http://127.0.0.1:18472/
```

Add `--capture` to the local test to refresh the 1200×630 social preview
at `site/public/cover.png`. Review it before publishing.

## Publish

Use Wrangler with access to the Bloodgraph zone. The configuration binds
both `bloodgraph.dev` and `www.bloodgraph.dev`. Keep `no-transform` on the
response so the deployed page runs only the scripts shipped with the site.

```sh
wrangler deploy --dry-run --config site/wrangler.jsonc
wrangler deploy --config site/wrangler.jsonc
node site/smoke.mjs
node site/smoke.mjs https://www.bloodgraph.dev/
```
