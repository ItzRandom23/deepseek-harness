import re
import pathlib
import sys

raw = pathlib.Path(sys.argv[1]).read_bytes().decode("utf-16", errors="replace")
log = re.sub(r"\x1b\[[0-9;]*m", "", raw)
lines = log.splitlines()
shown = 0
for i, line in enumerate(lines):
    if "FAIL" in line and "agent-instructions" in line and shown < 3:
        shown += 1
        print("=" * 80)
        print(line.strip()[:200])
        for extra in lines[i + 1:i + 16]:
            print("   ", extra.rstrip()[:200])
