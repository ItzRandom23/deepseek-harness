# Turbo Agent token 基线

[English](baseline.md) | 中文

由 `scripts/turbo-baseline.ts`（`pnpm exec tsx scripts/turbo-baseline.ts`）从 `snapshots/` 中记录的快照会话生成——无密钥且确定；不发起实时模型调用。优化后重跑即可在同一语料上对比。

## 语料库

- 折叠的会话日志（每个快照目录中的最新代）：355
- 携带提供方用量的已完成 assistant 消息：1011

## 提供方报告的使用量（全部折叠会话）

| 类别 | Token 数 |
|---|---:|
| 未缓存输入 | 678417 |
| 缓存读取 | 1073070 |
| 缓存写入 | 0 |
| 输出 | 31836 |
| 推理（输出的子集） | 7298 |
| 缓存命中率（缓存读取 / 全部提示词） | 61.3% |

## 原始日志的启发式构成（token-meter 固定估算）

构成按原始日志中每条记录的消息计算，因此被压缩或替换的节点仍按原大小计入；它是输入形态画像，不是提供方计费的 surface。工具 schema 按每会话最后一条 `request/header` 计价。

| 类别 | 启发式 Token 数 |
|---|---:|
| 系统提示词 | 17938 |
| 工具 schema | 3573 |
| 工具结果 | 96446 |
| 其他消息（用户/助手/开发者） | 66432 |

## 最大的会话

| 会话 | Assistant 消息 | 未缓存输入 | 缓存读取 | 缓存写入 | 输出 | 系统 | 工具 schema | 工具结果 | 其他消息 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `snapshots/web/goal-multi-turn-actions/session.v4.jsonl` | 12 | 10012 | 103040 | 0 | 2384 | 64 | 7 | 527 | 1795 |
| `snapshots/web/permission-policy-context/session.v4.jsonl` | 7 | 1338 | 106752 | 0 | 838 | 64 | 7 | 140 | 899 |
| `snapshots/web/cordis-tool-round/session.v3.jsonl` | 7 | 15310 | 51200 | 0 | 321 | 7 | 7 | 0 | 513 |
| `snapshots/session/timeline-plan/session.v4.jsonl` | 7 | 2161 | 59264 | 0 | 375 | 52 | 7 | 420 | 293 |
| `snapshots/sdk/plan-review/session.v4.jsonl` | 6 | 60000 | 0 | 0 | 192 | 89 | 109 | 86 | 167 |
| `snapshots/session/timeline-follow-chat/session.v4.jsonl` | 6 | 9447 | 42368 | 0 | 562 | 52 | 7 | 281 | 399 |
| `snapshots/sdk/goal-rounds/session.v4.jsonl` | 5 | 50000 | 0 | 0 | 160 | 58 | 7 | 111 | 74 |
| `snapshots/web/ptc-escalation-approved-scoped/session.v4.jsonl` | 4 | 1880 | 34952 | 0 | 657 | 67 | 7 | 45 | 519 |
| `snapshots/session/ptc-scoped-repl/session.v4.jsonl` | 4 | 8376 | 27264 | 0 | 835 | 55 | 7 | 36 | 740 |
| `snapshots/web/changed-files-turn/session.v4.jsonl` | 4 | 8718 | 26496 | 0 | 1025 | 64 | 7 | 190 | 754 |
| `snapshots/session/mcp-resources/session.v4.jsonl` | 4 | 8124 | 23808 | 0 | 638 | 55 | 7 | 419 | 536 |
| `snapshots/web/present-svg/session.v4.jsonl` | 3 | 7338 | 22272 | 0 | 2378 | 64 | 7 | 47 | 1721 |
| `snapshots/web/ptc-escalation-approved/session.v4.jsonl` | 3 | 1694 | 25728 | 0 | 593 | 67 | 7 | 25 | 492 |
| `snapshots/web/navigation-panes/session.v3.jsonl` | 3 | 630 | 23552 | 0 | 289 | 7 | 7 | 0 | 412 |
| `snapshots/session/plugin-manager-mcp/session.v4.jsonl` | 3 | 14451 | 8448 | 0 | 288 | 56 | 99 | 45 | 326 |

## 说明与限制

- 记录会话的模型输出是回放固定的，因此这个语料衡量的是 token 形态与提供方记账，而不是实时任务成功率。实时成功基线需要 `DEEPSEEK_API_KEY`（或另一个已配置提供方）加带校验器的脚本化任务；生成本基线时不可用。
- 不计算价格：记录日志只携带 token 分桶，fixture 中没有附带价格表。
- 启发式构成使用 token meter 的固定密度估算，它低估中文文本与 JSON schema；上面的提供方分桶是记录调用的精确值。
