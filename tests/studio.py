"""Pair the real bridge to a private test folder. Record the editor arguments only."""
from pathlib import Path
from tempfile import TemporaryDirectory
import http.client
import json
import os
import pty
import re
import subprocess
import sys
import time

cli = Path(sys.argv[1]).resolve()
for args in [("run", "--neoblood"), ("edit", "--neoblood", "--yes"),
             ("edit", "--neoblood", "--browser")]:
    assert subprocess.run([cli, *args], capture_output=True, timeout=4).returncode == 2

with TemporaryDirectory() as folder:
    root = Path(folder)
    command = root / "neoblood"
    command.write_text("""#!/usr/bin/python3
import json, os, sys
with open("opened", "a") as log:
    print(json.dumps([os.isatty(0), os.getpgrp() == os.getpgid(os.getppid()), *sys.argv[1:]]),file=log)
""")
    command.chmod(0o755)
    name = "workflow sample.braki"
    graph = root / name
    graph.write_text('run("A", "echo a")\n')
    master, slave = pty.openpty()
    proc = subprocess.Popen([cli, "edit", "--neoblood", "--no-open"], cwd=root,
        env={"HOME":folder,"PATH":folder+os.pathsep+os.defpath}, stderr=subprocess.PIPE,
        stdin=slave,stdout=slave,text=True)
    try:
        proc.stderr.readline()
        proc.stderr.readline()
        match = re.fullmatch(r'https://bloodgraph\.dev/studio/#connect=(\d+)\.([a-f0-9]{64})',proc.stderr.readline().strip())
        assert match
        port, key = match.groups()

        def post(path, status=200, **values):
            conn = http.client.HTTPConnection("127.0.0.1", int(port), timeout=4)
            try:
                conn.request("POST", "/"+path, json.dumps(values), headers={
                    "Origin":"https://bloodgraph.dev", "X-Braki-Key":key,
                    "Content-Type":"application/json"})
                response = conn.getresponse()
                assert response.status == status, response.status
                return json.loads(response.read())
            finally:
                conn.close()

        files = post("files")
        assert files["neoblood"] and not files["running"]
        version = files["files"][0]["version"]
        graph.write_text('run("B", "echo changed")\n')
        post("run",409,name=name,version=version,target="neoblood")
        version = post("files")["files"][0]["version"]
        post("run",409,name=name,version=version)
        assert not (root/"opened").exists()
        for target in ["neoblood","tui"]:
            post("run",name=name,version=version,target=target)
            for _ in range(100):
                data = post("files")
                if not data["running"]:
                    break
                time.sleep(.025)
            assert not data["running"] and data["result"] is None
        assert [json.loads(row) for row in (root/"opened").read_text().splitlines()] == [
            [True, True, "--workflow", name], [True, True, "--workflow-tui", name]]
    finally:
        proc.terminate()
        proc.wait(timeout=5)
        os.close(master)
        os.close(slave)
print("Studio pairing, stale save, foreground review and both targets passed")
