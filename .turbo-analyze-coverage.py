import collections
import re
import pathlib

import sys
raw = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else r"C:\Users\pulki\AppData\Local\Temp\opencode\coverage.log").read_bytes().decode("utf-16", errors="replace")
log = re.sub(r"\x1b\[[0-9;]*m", "", raw)
fails = collections.Counter()
fail_lines = []
samples = [line for line in log.splitlines() if "FAIL" in line][:3]
print("SAMPLES:", [repr(s[:180]) for s in samples])
for line in log.splitlines():
    m = re.search(r"FAIL\s+\|[^|]+\|\s+(\S+)", line)
    if m:
        fails[m.group(1)] += 1
        fail_lines.append(line.strip())
print(f"failing tests total (FAIL lines): {sum(fails.values())} across {len(fails)} files")
print("\nTop failing files:")
for name, count in fails.most_common(25):
    print(f"{count:5d}  {name}")
print("\nFailures in fork-touched areas:")
for name, count in sorted(fails.items()):
    if any(k in name for k in ("token-meter", "spill-policy", "tool-result-pruner", "compaction-basic", "tool-lazy-loader", "repeat-tool-reminder", "home-paths", "session-log", "ui-settings-session-log", "ui-brand-official", "bundle/base", "system-prompt", "product-telemetry", "product-analytics", "tool-subagent/", "context-meter")):
        print(f"{count:5d}  {name}")
print("\nCoverage table rows for touched files:")
for line in log.splitlines():
    if any(k in line for k in ("tool-lazy-loader", "spill-policy", "breakdown-projection", "shaping.ts", "repeat-tool-reminder", "home-paths")) and ("%" in line or "ERROR" in line):
        print(line.strip()[:200])
print("\nThreshold/ERROR coverage lines:")
for line in log.splitlines():
    if "ERROR" in line and ("%" in line or "coverage" in line.lower()):
        print(line.strip()[:220])
