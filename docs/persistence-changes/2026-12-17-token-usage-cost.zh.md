---
description: "记录持久化类型更改及其兼容性确认。"
kind: persistence-change
---

# 2026-12-17-token-usage-cost

[English](2026-12-17-token-usage-cost.md) | 中文

## 概述

为持久化的 token 用量增加可选的 `costUsd` 字段，使供应商上报的计费金额可以随 assistant 消息、尝试或压缩摘要一起记录。

## 目录

- [声明](#declaration)
- [兼容性](#compatibility)
- [验证](#verification)
- [开发备注](#dev-note)

<a id="declaration"></a>
## 声明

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
## 兼容性

已有记录仍然有效：该字段可选，缺失表示供应商未提供计费金额而非价格为零，不理解该字段的读取方会忽略它。只有当供应商上报总计时费金额且金额为正时，写入方才添加该值。没有判别字段或必填字段变化，因此现有 V4 解释在读写两个方向仍安全。

<a id="verification"></a>
## 验证

pnpm exec vitest run packages/llm/llm-pi-ai/tests/convert.spec.ts packages/llm/token-meter/tests/token-usage-projection.spec.ts：2 个文件，150 个测试通过。

<a id="dev-note"></a>
## 开发备注

无。
