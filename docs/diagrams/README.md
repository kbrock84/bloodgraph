# Bloodgraph diagrams

Select a diagram to open its editable Braki source. Each full-size SVG is also available separately.

## Studio review

[![Studio pairs to a local project and hands the saved graph to Neoblood for native review.](studio.braki.svg)](studio.braki)

[Full-size SVG](studio.braki.svg)

## Clients and core

[![Neoblood and standalone clients use the same Braki library.](bloodgraph.braki.svg)](bloodgraph.braki)

## Interactive demo

The [homepage replay](https://bloodgraph.dev/) simulates a patch review in the browser. The replay runs in the browser. Open the [workflow editor](https://bloodgraph.dev/studio/) to work with actual .braki files.

[![Cloudflare serves the replay. Three simulated investigations feed a patch, two checks and a local approval decision.](site.braki.svg)](site.braki)

[Full-size SVG](site.braki.svg)

## Workflow editor

[Studio](../../site/) uses two Blood WebAssembly modules to render the interface and compile Braki graphs. Pair a project explicitly to request native execution.

[![Canvas and source share a Blood WASM compiler. Drafts stay in browser storage until copied to a paired project.](studio-web.braki.svg)](studio-web.braki)

[Full-size SVG](studio-web.braki.svg)

## From brackets to output

The Blood library receives file contents from its caller. Rendering, workflow validation and actual execution have separate entry points. The [Blood package](../../blood/README.md) describes the split.

[![The native CLI and browser send text and supplied files to the Blood library. The CLI owns side effects and access to the host.](architecture.braki.svg)](architecture.braki)

[Full-size SVG](architecture.braki.svg)

## Attached execution

[Attached execution](https://github.com/kbrock84/braki/pull/76) ends on host disconnect. A separate durable service would need a checkpoint to resume this work.

[![The host exchanges JSON lines with the Braki process. The runner interleaves child input and output while watching for cancellation.](stdio.braki.svg)](stdio.braki)

[Full-size SVG](stdio.braki.svg)

## Updating diagrams

For each change, review the affected diagram. Update the source when ownership, data flow, behavior or recovery changes. Cover new paths here and link the relevant diagram in the pull request. Describe a proposed integration separately from a working one.


Regenerate from the repository root with the Blood build of [Braki](https://github.com/kbrock84/braki/blob/main/blood/README.md).

```sh
for f in docs/diagrams/*.braki; do
  braki - --safe -o - < "$f" > "$f.svg" || exit 1
done
```
