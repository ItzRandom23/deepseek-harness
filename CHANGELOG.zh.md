# 更新日志

[English](CHANGELOG.md) | 中文

## Turbo Agent 0.3.0-turbo.1（首个 Turbo Agent 版本，未发布）

首个 Turbo Agent 版本。Turbo Agent 是 DeepSeek Harness（MIT）的独立 fork，基于上游 fork 点提交。它与 DeepSeek 无隶属、赞助或背书关系。原始 MIT 版权声明在 `LICENSE` 中原样保留，并新增一行 fork 版权。各包清单仍为 `0.3.0-rc.1` 版本；`0.3.0-turbo.1` 版本号尚未盖印，任何内容均未发布。

### 新增

- 新的 `guard/tool-lazy-loader` 插件：其 defer 配置中的工具在每个新 agent 创建时即被拒绝，schema 不进入请求，直到模型通过 `search_tools` 发现并以 `load_tools` 加载。空 defer（随附基础包默认）时不起作用。
- 基础包中的选配廉价委派路由：已禁用的 `tool-subagent-cheap` 行，钉在低推理强度路由上（随附为 `deepseek-official/deepseek-flash/low`），部署方通过 profile patch 启用。
- `repeat-tool-reminder` 的可选 `block` 模式：达到最高阈值时，重复工具调用变为阻止决策（`REPEAT_TOOL_CALL`）而非仅提醒；默认仍为 `remind`。
- 压缩时的工具结果去重：与较晚副本完全相同的较早纯文本结果在压缩时替换为一行标记，最新副本保持原文。随附基础包已启用；插件默认关（`dedupeRepeatedResults` / `dedupeMinChars`）。
- 无密钥 token 基线：`scripts/turbo-baseline.ts` 将记录的快照会话折叠为 `docs/turbo/baseline.md`（确定性，不发起实时模型调用）。
- `turbo_agent` Python 垫片包，与保留的 `deepseek_harness` 实现模块并存。
- 钉住系统提示词/工具 schema 前缀跨组装与跨注册顺序字节稳定的回归测试。
- 无数据丢失的 home 回退：未显式配置且未设 `TURBO_HOME`/`DSH_HOME` 时，若 `~/.turbo` 尚不存在而 `~/.dsh` 存在，则使用 `~/.dsh`。

### 变更

- DeepSeek Harness 更名为 Turbo Agent：npm 作用域 `@deepseek-ai/dsh-*` 变为 `@turbo-agent/turbo-*`，CLI bin `dsh` 变为 `turbo-agent`（短别名 `tbagent`），用户可见品牌、文档、网站、favicon/字标/桌面图标，以及默认 home `~/.turbo`（`$TURBO_HOME` 为主，`$DSH_HOME` 作为遗留继续受支持）。
- Spill 策略在定价前整形文字工具结果：剥除 ANSI 转义与回车进度更新；相同连续短行折叠为标记，并受 `collapseDuplicateLineMaxLength`（默认 60）限制，长重复载荷行保持原样交由保留策略；默认开启（`stripAnsi` / `collapseDuplicateLines`，可在 `cordis.yml` 覆盖）；文件读取结果保持原文精确。
- Token meter：`contextBreakdown` 现在单独报告 `toolResultTokens`（投影状态版本 8），上下文计量器新增工具结果行，`TokenMeterConfig.enabled`（默认 `true`）可关闭投影发布。
- `ui-brand-official` 按重品牌后的包重写（仅侧栏图形）。
- Agent 模式更名并从五种精简为三种：**Forge**（原 Standard，吸收 Creator 的插件/预设创建流程）、**Converse**（原 Chat，从 Minimal 获得持久终端与图片读取）、**Batch**（原 PTC）。Minimal 和 Creator 预设已从选择器中隐藏，但仍可供在其下记录的会话解析；预设 id（`standard`/`chat`/`ptc`）保持不变，既有会话可继续组合。
- 首次运行的模型设置引导：尚无可用提供商时，模型页会说明下一步；自定义提供商表单提供 OpenRouter/Ollama/LM Studio 接口预设；未配置任何模型时，输入框模型选择器会引导至「设置 → 模型」。
- Turbo Agent 官方 logo（黑色背景上的霓虹绿六边形环）替换了各处的占位 tile：桌面应用图标、Web 安装图标与 favicon、托盘图标以及侧边栏品牌标记。1024px 栅格母版位于 `assets/branding-source/`，由桌面 tile SVG 嵌入后供图标管线裁切。
- 通用设置新增「安全与隐私」分组：实时连接状态与 loopback 范围、会话日志上传开关状态（默认关闭），以及一键下载脱敏诊断报告（仅白名单事实，不含密钥、令牌、设置值或会话内容）。
- 模型编辑器新增提供商连接测试：按表单当前显示的内容（含未保存的密钥）探测接口，报告延迟与模型数量或拒绝原因，且不改动草稿中的模型列表。
- 审批命令预览结构化：显式显示请求的工作目录，命令旁以警告标签提示保守的风险信号（破坏性标志、下载并运行管道、权限提升）。提示仅供展示，不决定权限。
- 脱敏会话导出：会话标题菜单新增「复制 Markdown（已脱敏）」与「下载会话日志（已脱敏）」。两条 Host 路由均接受 `?redact=true`，将已知密钥前缀、JWT、Authorization/Bearer 值、URL 密码与 `键 = 值` 赋值替换为 `[REDACTED]`（保留引号以保持 JSONL 可解析）。附件不脱敏。
- 模型菜单显示会话预计费用：pi-ai 目录定价（美元/百万 token）现通过模型目录透出，输入框模型菜单按当前模型费率与累计用量显示会话预计费用。未声明费率的模型（包括 DeepSeek 路由）不显示估算。
- 批处理建议：在新会话画面中，默认预设下若草稿呈批量形态（量化集合、通配符、逐项措辞），预设提示会提供一键切换到批处理模式的入口（当批处理可用时）。关闭后该画面不再显示。
- 精选预设包：**代码审查**（只读文件系统，标注文件与行号报告缺陷与测试缺口）、**文档写作**（专注文档编辑）与**日志分析**（针对日志聚合调优的批处理管线）加入 Forge/Converse/Batch 之列。
- 通用设置新增「关于」分组：独立性说明，以及源代码、MIT 许可证、第三方声明与更新日志的链接。
- 上下文用量面板显示缓存命中占输入 token 的比例（来自会话累计用量），使提示缓存的节省与占用率一同可见。
- 提供方实际费用：报告实际金额的 pi-ai 路由（如 OpenRouter）现在将实际美元金额累计进用量投影（状态 v3），模型菜单在有实际值时显示实际总费用而非目录估算。
- `verify-cordis-config` 现在将符号链接配置及其 Windows 实体化存根解析到目标；最后一个仅 Windows 失败的门禁已修复（本地 458 个配置全部通过）。
- 修正 Web UI、DeepSeek 对话导入、网络代理、公开部署与桌面卸载指南：统一使用 Turbo Agent 名称与 `turbo-agent` 命令，说明当前 `~/.turbo` 主目录与旧版 `~/.dsh` 回退（导入续聊不再把登录 DeepSeek 账号写成模型前提）。
- 插件市场界面改称 Turbo Agent：八种 UI 语言的发现状态与兼容性文案、其包 README，以及 GitHub 评审、MCP 记忆、插件市场与发布指南均改用 `turbo-agent` 命令与当前主目录名称（`engines.dsh` 等 manifest 键与 `dsh-base` 等保留标识不变）。
- Python SDK 运行时 wheel 现同时安装 `turbo-agent` 控制台命令，保留 `dsh` 别名指向同一启动器（缺少主目录时的诊断会显示实际调用的命令名）；SDK 参考与 Python SDK 指南改用新主名称。

### 已修复

- 关闭智能体团队协同时不再启动新智能体：挂载 Agent Teams 服务后，会话所在树关闭团队协同时，`subagent`、`subagent_fork`、`workflow` 以及外部委派工具不会出现在模型的工具列表中，其委派指引会被移除，直接调用也会以 `TEAMWORK_REQUIRED` 错误被拒绝。已在运行的智能体仍可通过控制工具联系，未挂载 Agent Teams 服务的组合仍保留独立委派能力。
- 桌面引导不再把可选的 DeepSeek 账号路由（`account/getState`）视为启动必需项，因此随附配置可在没有账号的情况下打开欢迎窗口。Desktop Host 还随附已禁用的 `remote-config`，消除了配置任何提供方之前向硬编码 `harness.deepseek.com` 发出的配置请求。

### 移除

- 旧 DeepSeek 账号数据：新构建会在启动时、provider 服务挂载前自动删除 `deepseek-account-platform/*` 授权和设备记录。API 密钥、无关凭据记录、设置和聊天记录会保留。`pnpm run migrate:legacy-account` 仍可用于启动前的离线清理。文件缺失时无操作；损坏的 YAML 会原样保留并报告，且不会打印其中的值。本分支没有随附 OS 凭据存储提供方，因此没有 OS 凭据库条目需要删除；迁移可安全重复运行。
- 随附遥测端点：基础包中会话遥测默认 `DISABLED` 且无端点，桌面产品分析需要 `DSH_PRODUCT_ANALYTICS_OTLP_URL`，product-telemetry-otel 的端点/通道默认不再指向 DeepSeek 基础设施，DeepSeek 会话日志贡献者在基础包中默认禁用。未经显式启用，不向外发送任何数据。
- 随附品牌包中的 DeepSeek 鲸鱼渲染器、源自 DeepSeek 的帧图以及其余 DeepSeek 首页图像。

### 已知问题

- 自重品牌以来，全仓双语配对记录对未触及的文件对已过期；被触及的文件对随每次提交重新记录。见 `docs/turbo/known-issues.md`。
- 基线提交时的记录快照期望仍含重品牌前的「powered by DeepSeek Harness」系统提示词；快照需重新记录（源码文本已是 Turbo Agent）。`snapshots/web/creator-persona/` 回放夹具即属此列，且在 Windows 上还会因外壳区块与本地已安装技能而偏离；请在干净的 POSIX 环境重新记录。
- 桌面 About 对话框仅显示名称与版本；Web 在「设置 → 通用 → 关于」中提供归属说明与链接，但完整声明文本为外链而非内嵌。
- 某些用户可见文案仍使用旧名称（CLI 帮助显示文本、桌面 locale 字符串与内部文档散文中的 `dsh`）；功能性标识符（`@deepseek-ai/cordis`、`deepseek-official` 路由、`DEEPSEEK_API_KEY`、`DSH_*` 环境变量）有意保留。
- 本版本范围内的验证均为无密钥：不声称实时提供方成功率或成本。见 `docs/turbo/optimizations.md`。
