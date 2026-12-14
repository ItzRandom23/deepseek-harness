import re
import pathlib

import sys
raw = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else r"C:\Users\pulki\AppData\Local\Temp\opencode\coverage.log").read_bytes().decode("utf-16", errors="replace")
log = re.sub(r"\x1b\[[0-9;]*m", "", raw)
lines = log.splitlines()
targets = [
    "installed-product-isolation",
    "session-format-corpus",
    "experimental-package-policy",
    "check-workspace-constraints",
    "runtime-roster-isolation",
    "agent-instructions.spec",
    "ui-brand-official/tests/browser-plugin",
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
            print(line.strip()[:220])
            for extra in lines[i + 1:i + 9]:
                print("   ", extra.strip()[:220])
            break
print("\nCoverage summary sample:")
for line in lines:
    if "All files" in line or "% Stmts" in line or "Coverage for" in line:
        print(line.strip()[:220])
