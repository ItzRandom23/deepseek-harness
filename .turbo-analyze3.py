import re
import pathlib
import sys

raw = pathlib.Path(sys.argv[1]).read_bytes().decode("utf-16", errors="replace")
log = re.sub(r"\x1b\[[0-9;]*m", "", raw)
lines = log.splitlines()
targets = [
    "session-format-corpus",
    "does not extend",
    "compatibility-preflight",
    "bundle-plugins",
    "profile-resolution",
    "remote-metadata",
    "build.spec",
    "client-bundle-purity",
    "spill-policy-terminal",
]
shown = set()
for i, line in enumerate(lines):
    if "FAIL" not in line:
        continue
    for t in targets:
        if t in line and t not in shown:
            shown.add(t)
            print("=" * 80)
            print(line.strip()[:200])
            for extra in lines[i + 1:i + 22]:
                print("   ", extra.rstrip()[:200])
            break
