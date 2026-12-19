# Turbo Agent live A/B results

English only.

## Status

Not run. No provider API key was present in the environment, so the live baseline and live arms were skipped rather than substituted with synthetic numbers.

To run the later benchmark, set a dedicated low-limit key in the environment (for example `DEEPSEEK_API_KEY`) without pasting it into chat or committing it, then follow this order: write the scripted task set and acceptance rule, run paired baseline/optimized arms, save raw token and task-success records, and update this file only from those records.

No claim of live token savings or live success parity is made for any optimization. Until that evidence exists, output shaping and repeated-result dedupe remain disabled in the shipped base bundle. Synthetic fixture measurements in the optimization notes are heuristics only.

The local baseline is recorded in [baseline.md](baseline.md); it is keyless evidence of recorded-session shape, not a live success or cost result.

## Claim approval

“Build fast. Spend less.”, “Spend less”, and any similar cost or token-saving claim may appear in the Store listing or README only after this file contains a measured result from a completed live comparison that supports that wording. UI copy alone is not evidence. Until then, do not put a savings number or such a claim in public Store or README copy.
