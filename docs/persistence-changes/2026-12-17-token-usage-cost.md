---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-12-17-token-usage-cost

English | [中文](2026-12-17-token-usage-cost.zh.md)

## Summary

Adds an optional `costUsd` field to persisted token usage so a provider-reported billed cost can be recorded with an assistant message, attempt, or compaction summary.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-12-17-token-usage-cost
baseline: false
changes:
  - root: "event:assistant/attempt"
    previous: "2026-09-16-session-format-v4"
    after: "39aea4918333186466d0ef13e5e330d432c2e5f679709684037119207b9ec39a"
    decision: same-version
  - root: "event:assistant/message"
    previous: "2026-09-16-session-format-v4"
    after: "b33384cad1bb37fde7462b897a6147555998e990aeff8240758b606bee2ba568"
    decision: same-version
  - root: "event:compaction/summary"
    previous: "2026-09-16-session-format-v4"
    after: "b2200ff436821da1fac464f76fa7e4b90dd3b4def5a5aa906562850dde0b1314"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

Existing records remain valid: the field is optional, absence means the provider supplied no billed cost rather than a zero price, and readers that do not understand it ignore it. Producers add a positive value only when the provider reports a total billed cost. No discriminator or required field changes, so the existing V4 interpretation remains safe in both directions.

<a id="verification"></a>
## Verification

pnpm exec vitest run packages/llm/llm-pi-ai/tests/convert.spec.ts packages/llm/token-meter/tests/token-usage-projection.spec.ts: 2 files, 150 tests passed.

<a id="dev-note"></a>
## Dev Note

None.
