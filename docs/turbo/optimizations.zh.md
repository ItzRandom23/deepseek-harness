# Turbo Agent Token 优化

[English](optimizations.md) | 中文

Turbo Agent 是在 DeepSeek Harness（MIT）基础上重塑品牌的分支，目标是在不降低任务成功率的前提下削减 token 使用。本页记录每项优化、其配置开关、默认状态与实际测得的影响。它对比的记录语料基线见 [baseline.zh.md](baseline.zh.md)，可由 `pnpm exec tsx scripts/turbo-baseline.ts` 确定性地重新生成。

## 数字的测量方式

本次 fork 工作没有运行实时模型基准：当前环境没有提供方 API 密钥，因此本文任何地方都不声称实时任务成功率或美元成本。已测量（无密钥、确定性）的是：

- **记录语料的提供方分桶**（精确值）：355 个记录快照会话，1,011 条携带用量的已完成 assistant 消息——未缓存输入 678,417 token、缓存读取 1,073,070 token、输出 31,836 token，记录流量的缓存命中率为 61.3%。Phase 3 之后重跑基线脚本，生成文档逐字不变，符合固定记录的预期。
- **启发式构成**（token meter 固定估算）：系统提示词 17,938、工具 schema 3,573、工具结果 96,446、其他消息 66,432（原始记录日志的估算 token）。工具结果是记录中最大的输入类别。工具 schema 的数字低估了随附产品形态，因为记录的请求头是 fixture 规模的精简版。
- **合成载荷测量**，针对整形、去重与懒加载，使用 token meter 自身的估算器在构造的 fixture 上计算（详见各项）。这些测量的是变换本身，不是端到端任务结果。
- **逐项的单元/集成测试套件**（列在各项之下），全部无密钥通过，且在发生 surface 改写处包含回放确定性断言。

实时 A/B（相同脚本化任务、真实提供方、成功校验器、按路由价格）仍是后续工作，也是唯一能以货币计价节省、或证明实时流量任务成功率不变的办法。

## 概要

| # | 优化 | 配置开关 | 随附默认 | 实际测得的影响 |
|---|---|---|---|---|
| 3.1 | 字节稳定的提示词前缀（缓存复用） | —（system-prompt 的 `toolOrder`） | 始终启用（有测试钉住） | 各次组装的段落/工具字节不变；记录语料缓存命中率 61.3% |
| 3.2 | 工具输出整形（ANSI/进度/重复行） | spill-policy 的 `stripAnsi`、`collapseDuplicateLines` | 挂载 spill-policy 并设上限时开启（随附基础包） | 合成噪声 fixture：1,976 → 793 估算 token（−59.9%） |
| 3.3 | 压缩时重复结果去重 | tool-result-pruner 的 `dedupeRepeatedResults`、`dedupeMinChars` | 随附基础包开启（插件默认关） | 3 个相同的 4,000 字符结果：12,000 → 4,146 字符保留 |
| 3.4 | 工具懒加载 | tool-lazy-loader 的 `defer` | 选配（随附为空列表） | 30 个合成 schema：未加载时每请求 3,660 → 94 估算 token |
| 3.5 | 模型路由 | 压缩的 `summarizationProvider/Model`；subagent 的 `agentOptions`；`tool-subagent-cheap` 行 | 默认父路由；廉价行禁用 | 路由存在性由测试验证；每路由价格差取决于部署 |
| 3.6 | 重复调用循环中断 | repeat-tool-reminder 的 `mode: 'block'` | 选配（随附 `remind`） | 测试中在最高阈值阻止；不声称 token 数字 |

## 3.1 提示词缓存

随附组装已有缓存安全的形态：工具按字典序（或配置的 `toolOrder`）排列、系统段落只追加接纳、易变运行时事实（工作目录、sandbox/审批策略）不进入系统提示词，而是作为仅在变化时记录的独立用户角色快照。时钟上下文是可选且按时间节流的。Phase 3.1 新增 `packages/core/system-prompt/tests/prefix-stability.spec.ts`：当工具提供方以不同顺序返回 schema 时，段落、变量与工具 schema 在各次组装间必须字节不变，运行时上下文在其下变化也不例外。DeepSeek 适配器依赖提供方自动前缀缓存（不发出 `cache_control` 断点）；pi-ai 适配器携带上游缓存控制兼容层。缓存命中率已通过 token-meter 投影在 Web UI（上下文计量器与轮次用量面板）与日志中呈现。

## 3.2 工具输出截断与整形

上游已有、予以保留的部分：`spill-policy` 按内联上限裁剪结果（基础包中 `maxInlineTokens: 12500`），保留有序首尾并生成可重读的 spill 文件；`read` 支持 `offset`/`limit` 与可配置上限；`grep`/`glob` 结果有保留上限与截断信号；持久 shell 会裁剪输出。Phase 3.2 在 spill-policy 内新增整形（`packages/spill/spill-policy/src/shaping.ts`），在 post-execute 与 PTC dispatch-log 两条路径上、定价之前运行：剥除 ANSI 转义序列；回车进度覆盖只保留每行最后一段；连续相同短行折叠为 `[... N identical lines omitted]` 标记。两项默认开启且可独立覆盖（`stripAnsi`、`collapseDuplicateLines`）；折叠只适用于至多 `collapseDuplicateLineMaxLength`（默认 60 字符）的行，长重复行保持原样交由保留策略 spill；`read` 结果豁免，文件文本保持精确。在合成 fixture（100 行 ANSI 彩色、100 行 `\r` 进度、100 行相同行）上，估算 token 从 1,976 降至 793（−59.9%）。由 37 个 spill-policy 测试覆盖，包括整形开/关/独立/`read` 豁免用例。

## 3.3 上下文压缩

上游已有、予以保留的部分：`compaction-basic` 在路由上下文窗口 80% 时触发，先由工具结果裁剪器修剪超限结果（8,192 字符，头 4,096/尾 1,024），再摘要除逐字尾部（16%）以外的全部内容，整个过程走保持回放确定性的影子价替换协议。Phase 3.3 在同一次裁剪传递中新增精确重复消除（`dedupeRepeatedResults`、`dedupeMinChars`）：与较晚副本完全相同的较早纯文本结果通过同一协议替换为一行标记，仅最新副本保持原文——即重复读取的场景。随附基础包启用此项。三个相同的 4,000 字符结果，12,000 字符变为 4,146（保留原文加两条标记）。压缩仍在压力阈值批量运行、不是每轮触发，因此不会比既有摘要更频繁地重置缓存前缀。由裁剪器与 compaction-basic 套件覆盖（针对新裁剪器的 131 个 compaction-basic 测试通过）。

## 3.4 工具与技能懒加载

技能早已按需加载（有上限的目录加加载工具）。MCP 服务器早已支持按需加载（`toolLoading: 'on-demand'`，带 `load_tools` 加载器与上限目录）。Phase 3.4 为随附内置工具补上等价机制：新插件 `tool-lazy-loader`（`packages/guard/tool-lazy-loader`）。其 `defer` 配置中的工具在每个新 agent 创建时即被注册表的限制机制拒绝，因此既不发送 schema 也不发送 guidance 段；`search_tools` 按关键词以单行上限摘要发现它们，`load_tools` 按 agent 在下一步解除拒绝。已加载状态是 agent 级且只存内存；卸载插件或释放 agent 会解除其限制。随附基础包以空 defer 列表挂载它（不起作用、零成本），部署方按工具启用。在 30 个合成重型 schema 上，全部延迟后每请求 schema 成本从 3,660 降至 94 估算 token（仅两个加载工具），直到模型加载所需工具为止。由 11 个插件测试覆盖，包括一次完整的搜索—加载—使用循环运行。

## 3.5 模型路由

路由接缝此前已存在并予以保留：压缩摘要有自己的 `summarizationProvider`/`summarizationModel`（默认父路由，这同时复用父级缓存前缀——改走其他路由会失去该复用，因此随附默认保持父路由）；会话标题有专用 LLM 提供方配置；subagent 子任务接受部署级 `agentOptions`（提供方/模型/推理强度/最大 token）与受 Host 设置门控的逐次调用模型选择。Phase 3.5 在基础包中新增一条即开即用的廉价委派行：`tool-subagent-cheap`（随附禁用，因为其 schema 否则会占用每次请求的 token），钉在低推理强度的 `agentOptions` 路由上，供搜索/读取/总结类子任务。在 profile patch 中以 `disabled: false` 启用它，并将 `agentOptions` 改为部署实际提供的路由。困难推理保持父路由；fork 子任务有意不带路由字段，以保留 KV 缓存复用。

## 3.6 其他小胜

- **循环中断（新增）：** `repeat-tool-reminder` 新增 `mode: 'block'`。随附默认（`remind`）只在重复 3/5/8 次时注入递增提醒；`block` 模式把达到或超过最高阈值的重复变成带 `REPEAT_TOOL_CALL` 标识的阻止错误结果。它是选配项，因为阻止可能影响合理的幂等轮询。
- **推理预算：** 按路由的推理强度已可按 agent、按 subagent 子任务（`agentOptions`）与按压缩/标题路由选择；无需改代码。
- **紧凑 JSON：** 两个 LLM 适配器在模型线路上都以普通 `JSON.stringify` 序列化请求体（不美化）；已在 `llm-deepseek` 请求序列化中核实。无需改代码。
- **补丁式编辑：** `apply_patch` 与 str-replace 编辑器已是默认文件修改工具。无需改代码。
- **本地预过滤：** `grep`（ripgrep 支撑）、`glob`、LSP 工具与可选的 SQLite 会话搜索已能无模型往返地解决大多数查找。无需改代码。

## 验证

本次 fork 已运行的无密钥套件（全部通过）：token-meter（与 context-meter 客户端 spec 合计 149）、spill-policy（37）、tool-result-pruner（13）与 compaction-basic（131）、tool-lazy-loader（11）、tool-subagent（在 base/tool-subagent 的 58 合计中）、repeat-tool-reminder（26）、system-prompt 前缀稳定性（2）、base bundle（同在 58 合计中）、product-telemetry 与 web-app product-analytics（29）。运行的文档门包括翻译配对、模型体验一致性（445 个 README）、Markdown 链接解析（3,261 个文件）、配置/工具目录再生成检查与包元数据验证。每次提交也都通过了仓库暂存区的提交前 lint 与配对钩子。

未运行的：实时提供方基准（环境无 API 密钥）、完整的仓库构建/类型检查门禁（本地 Node 24.15 低于仓库 24.22.3 下限，这些通道由 CI 负责）、浏览器快照录制（需要密钥）。`verify-cordis-config` 报告了一个既有失败，位于某个 ACP 测试 profile 文件上，该文件与上游基线提交逐字相同，与本次 fork 改动无关。

## 默认启用决策（Phase 9）

实时 A/B（Phase 8）因环境中无提供方 API 密钥而未能运行，因此没有选配功能凭借实时证据获得 promoted 默认。默认状态保持与随附一致：输出整形与压缩去重依靠其无密钥证据（确定性变换、回放安全协议与通过的套件）继续在基础包中启用；block 模式、懒加载器的 defer 列表与廉价 subagent 路由继续保持选配。仅在实时运行证明任务成功率持平或更优且 token 或成本可测得下降后，才复议每一项选配功能。

## 需以实时数据复议的决策

- 一旦实时任务构成显示哪些工具实际闲置，再逐部署启用 `tool-lazy-loader` 的 defer 列表与 `subagent_cheap`。
- 仅在实时观察到循环行为的部署中把 `repeat-tool-reminder` 翻到 `block` 模式；提醒仍是安全默认。
- 在任何提示词形态变更后，用实时会话的 token-meter 投影按路由重新测量缓存命中率，之后才引用节省百分比。
