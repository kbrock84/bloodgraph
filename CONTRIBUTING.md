# Contributing to Bloodgraph

Build on Linux or WSL using the [setup instructions](README.md#try-bloodgraph).
Run `make test` to exercise the core, CLI, browser pairing and Neoblood handoff.
The [full graph](docs/github.md#run-this-repositorys-checks) also tests the frontend, previews and rendering speed.

Keep [language and routing](blood/braki) independent of the host. The [CLI](blood/cli) owns files, processes and the attached runner. The [Wasm adapter](blood/wasm) serves browser clients. Keep [diagrams](docs/diagrams/README.md) current.

## What to aim for

- **Easy to read first.** New syntax has to make sense to someone who has never seen braki. If a feature can be a word in `( )`, it doesn't need new punctuation.
- **Helpful mistakes.** An error points at the spot and says what to write instead.
- **Safe by default.** Drawing never runs anything. Results are data, and never become commands.
- **Update the docs with the code.** [The guide](docs/guide.md) is also what `braki guide` prints for LLMs, so keep it short.

## Dependencies and distribution

Review changes to the frozen workspace and keep dependencies permissively licensed.
The [upstream workflows](.github/upstream-workflows) are documentation. Leave publication disabled in this fork.

## License

Braki is under [Apache 2.0](LICENSE), and so is anything you contribute to it.
