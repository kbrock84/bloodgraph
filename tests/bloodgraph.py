"""The Neoblood profile keeps native Braki files and user settings separate."""
import os
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

cli = Path(sys.argv[1]).resolve()
alias = cli.with_name("braki")
source = Path("docs/diagrams/bloodgraph.braki").resolve()

with TemporaryDirectory() as folder:
    root = Path(folder)
    env = dict(os.environ, HOME=folder, XDG_CONFIG_HOME=folder)
    env.pop("BRAKI_HOME", None)

    def run(*args, binary=cli, **opts):
        return subprocess.check_output([binary, *args], cwd=root, env=env,
                                       text=True, timeout=10, **opts)

    version = run("--version")
    assert version.startswith("bloodgraph ") and run("--version", binary=alias) == version
    assert "bloodgraph run <file.braki>" in run("--help")
    selected = root / "braki/themes/selected"
    selected.parent.mkdir(parents=True)
    selected.write_text("glass")
    assert "▸ neoblood" in run("theme")
    run("theme", "amber")
    assert "▸ amber" in run("theme", binary=alias) and selected.read_text() == "glass"
    assert run("-", "--safe", "-o", "-", input=source.read_text()) == Path(f"{source}.svg").read_text()

    (root / "smoke.braki").write_text('run("Test", "echo ready")\n')
    run("run", "smoke.braki", "--yes", "--allow", "echo ready")
    assert any((root / ".bloodgraph/runs").iterdir())
    assert not (root / ".braki").exists()
