BIN := target/bloodgraph/bin
NEOBLOOD ?= neoblood

.PHONY: bloodgraph demo test

bloodgraph:
	node blood/assets.mjs --bloodgraph
	mkdir -p $(BIN)
	cd blood && blood pkg fetch && blood check && blood --frozen build braki_cli.main --release -o ../$(BIN)/bloodgraph
	ln -sfn bloodgraph $(BIN)/braki

demo: bloodgraph
	NEOBLOOD_SYSTEM_TOOLS=1 PATH="$(CURDIR)/$(BIN):$$PATH" "$(NEOBLOOD)" --demo

test: bloodgraph
	cd blood && blood --frozen test
	python3 tests/cli.py $(BIN)/bloodgraph
	python3 tests/live.py $(BIN)/bloodgraph
	python3 tests/bloodgraph.py $(BIN)/bloodgraph
	python3 tests/studio.py $(BIN)/bloodgraph
	python3 tests/lsp.py $(BIN)/bloodgraph
	python3 tests/run_stdio.py $(BIN)/bloodgraph
	python3 tests/terminal/render.py $(BIN)/bloodgraph
