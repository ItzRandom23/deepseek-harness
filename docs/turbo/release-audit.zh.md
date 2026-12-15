# Turbo Agent 发布审计

[English](release-audit.md) | 中文

针对本 Fork 的 Turbo Agent 从零到生产 playbook 的最终验证审计，于 2026-12-15 在 `turbo-agent-work` 分支的提交 `d258bda52932569d0794b06856bfae38b7d0102b` 上运行。本记录是针对单个提交的证据；发布前须在发布提交上重跑。

## 结论

**NOT READY（未就绪）。** 许可证、署名、工作区改名、无密钥令牌基线、主目录迁移以及默认关闭遥测均已就位。发布被“阻断项与待决事项”一节所列问题阻断：该分支不存在 CI 运行记录、本地 Node（v24.15.0）低于仓库下限（`^24.22.3 || >=26.13.1`）、七项 `test:docs` 门禁失败、尚未运行任何实况 A/B 基准测试，且桌面端深链接命名标准未达标。

## 方法与限制

下表每项结论均注明产生该结论的命令或文件，除非该行另有说明，均于 2026-12-15 在本检出中执行。本次审计未发布、未打标签、未推送任何内容，也未更改产品代码。

本次审计未运行的项目包括：干净克隆的构建、类型检查、代码检查与完整测试通道（本地 Node 低于仓库下限，且每个 `pnpm` 脚本都会发出警告）；任何语言环境下打包后的 CLI 或桌面应用；`gitleaks`（未安装，仓库内无配置）；`pnpm audit` 或 `pnpm licenses list`；图像元数据检查（未运行 `exiftool`）；联网监控下的干净配置会话；以及任何实况提供方基准测试（本环境无 API 密钥）。依赖这些步骤的行标记为**未验证**，不作假定。

## 审计表

| # | 区域 | 状态 | 证据 |
|---|---|---|---|
| 1 | 许可证 | 完成 | `LICENSE` 保留原始 `Copyright (c) 2026 DeepSeek` 行，并新增 `Copyright (c) 2026 Pulkit Madan (Turbo Agent contributors)`。`pnpm run verify-third-party-notices` 通过：“THIRD_PARTY_NOTICES.md is up to date.” |
| 2 | 署名 | 完成 | `README.md` 声明“not affiliated with or endorsed by DeepSeek”以及“based on DeepSeek Harness (MIT)”。桌面端 About 致谢（`apps/desktop/src/locale.ts`）与设置中的 About 条目（`ui-settings-general` 语言包）均带有同一署名。 |
| 3 | 品牌文本 | 部分 | playbook 的 grep 结果不为零。全仓库 `deepseek\|dsh` 命中主要由内部 `dsh-*` 标识符和冻结的已归档笔记构成；产品界面上仍有大量命中（见下文“扫描结果”一节）。遗留的 (c) 类项目列于第 4 行和第 11 行。 |
| 4 | 命名 | 部分 | 显示名称“Turbo Agent”、二进制 `turbo-agent` 与 `tbagent`（`apps/cli/package.json`）、作用域 `@turbo-agent`（460 个工作区包，`vendor/` 之外无 `@deepseek-ai` 包名）、以及以 `TURBO_HOME` 为主、`DSH_HOME` 为遗留后备的环境变量，均已就位。深链接标准未达标：`turbo-agent://` 处处未出现，`apps/desktop/scripts/electron-builder-config.mjs` 注册的是裸 scheme `turbo`，打包后的 macOS 处理器与 `main.ts` 使用 `dsh://open`，且三个 CLI 文件仍声明 `NAME = 'turbo'`。 |
| 5 | 标志 | 部分 | `assets/branding-source/` 仅含栅格母版 `logo-1024.png` 与一份 README；无 `logo.svg` 与单色版本。[已知问题](known-issues.zh.md)记录 `apps/web/tests/app-icons.spec.ts` 通过、矢量重绘为后续工作。图像元数据未检查。 |
| 6 | 界面文案 | 未验证 | 本次审计未启动应用，故未在每种语言环境下逐屏点检。仓库脚本中有 `verify-client-ui-i18n` 门禁。 |
| 7 | CLI | 部分 | `turbo-agent` 与 `tbagent` 二进制已声明，启动器帮助快照（`apps/cli/tests/expected/launcher-help.txt`）已记录 `$TURBO_HOME`。由于本地 Node 低于仓库下限，未在此处执行构建后的 CLI。 |
| 8 | 文档 | 缺口 | `pnpm run test:docs` 报告 15 项通过、7 项失败：类型等价、翻译配对、npm 依赖目录、仓库引用、包 README 摘要、文档标准测试与包 README 局限。[已知问题](known-issues.zh.md)已记录全仓翻译配对的重新记录工作。 |
| 9 | 网站与 README 资源 | 部分 | `README.md` 的安装命令与链接指向本 Fork（`ItzRandom23/deepseek-harness`）。GitHub 仓库主页仍指向 `https://deepseek.com/harness`（第 11 行）。 |
| 10 | 包元数据 | 部分 | 工作区包名为 `@turbo-agent/turbo-*`（460 个），`vendor/` 之外无 `@deepseek-ai` 包名；其余 32 个名称为测试夹具（`@fixture/*`、`@local/*`）以及 `dsh-python-runtime-closure` 与 `tsc-compat`。`CHANGELOG.md` 记录 `0.3.0-turbo.1` 版本戳尚未应用、尚未发布任何内容。 |
| 11 | CI/CD 与 GitHub 设置 | 缺口 | `.github/workflows/` 下有 42 个工作流文件，其中两个仍命名为 `dsh-internal-release.yml` 与 `dsh-linux-arm-runtime.yml`。Fork 仓库 `ItzRandom23/deepseek-harness` 仍带有描述“DeepSeek Harness: Everything is a Plugin.”与主页 `https://deepseek.com/harness`（`gh repo view`）。`turbo-agent-work` 未启用分支保护（`gh api` 返回 404 “Branch not protected”），且 `gh run list --branch turbo-agent-work` 无运行记录。 |
| 12 | 配置与主目录 | 完成 | `TURBO_HOME` 为主，`DSH_HOME` 继续被尊重，且当 `~/.turbo` 不存在时会使用已有的 `~/.dsh`（`CHANGELOG.md`）；`agent-instructions` 测试将两个标签一并归类。遗留键 `manifest.dsh` 与 `engines.dsh` 作为已记录的兼容标识符保留。 |
| 13 | 优化项 | 部分 | 配置开关、测试与默认值与[优化说明](optimizations.zh.md)一致：字节稳定的前缀测试（`prefix-stability.spec.ts`）、溢出整形（`shaping.ts`）、压缩去重、可选的 `tool-lazy-loader` 包、重复调用守卫的 `block` 模式，以及默认禁用的廉价子代理行。两个默认启用的变换仅有无密钥证据；不存在实况成功率对等测量（第 14 行）。 |
| 14 | 基准测试 | 缺口 | 无密钥基线存在且确定性：355 个录制会话、678,417 个未缓存输入令牌、1,073,070 个缓存读取令牌、61.3% 缓存命中率（[基线](baseline.zh.md)）。`docs/turbo/live-results.md` 不存在，尚未运行实况 A/B；−59.9% 的整形数字是合成夹具测量，在[优化说明](optimizations.zh.md)中已标记为启发式估计，不是实测节省。 |
| 15 | 安全 | 部分 | `SAFETY.md` 明确认真写明实验状态：未进行安全审计，不得视为可供生产使用。已交付的基础捆绑包将文件写入限制在工作区内并在危险操作前征询许可，且 Web 界面默认绑定 `127.0.0.1`。`SECURITY.md`（私有报告渠道与响应时限）与 `docs/security/threat-model.md` 不存在；工作流与发布脚本中未发现 SBOM 或 npm 出处（provenance）配置。 |
| 16 | 机密 | 缺口 | 未运行全历史机密扫描：`gitleaks` 未安装，仓库无 gitleaks 配置，`.github/workflows/` 中不存在机密扫描、CodeQL 或 Semgrep 步骤。配置中以环境变量名引用密钥；本行内容未由任何扫描器验证。 |
| 17 | 依赖 | 部分 | 锁文件已提交，`verify-third-party-notices` 通过，且存在 `.github/dependabot.yml`。本次审计未运行 `pnpm audit`，亦未检查 Actions 的 SHA 固定。 |
| 18 | 遥测 | 完成 | 已交付的基础捆绑包以 `DISABLED` 模式、无端点挂载 `session-telemetry-otel`；部署方通过自备收集器选择启用（`DSH_TELEMETRY_MODE=FEEDBACK_ONLY` 配 `DSH_TELEMETRY_OTLP_URL`），而任一非空的 `DSH_TELEMETRY_DISABLED` 都会强制关闭该行。DeepSeek 会话日志贡献器同样默认禁用。未执行联网监控下的干净配置运行。 |
| 19 | 测试与 CI | 缺口 | `turbo-agent-work` 不存在 CI 运行记录（`gh run list` 返回空），故该分支无任何通道结论。本地 `test:docs` 有 7 项门禁失败（第 8 行），完整覆盖率通道在本 Windows 机器上因环境原因记录为失败，见[已知问题](known-issues.zh.md)。本地 Node v24.15.0 低于 `^24.22.3` 下限，故本地构建、类型检查、代码检查与测试结果不具权威性。 |
| 20 | 已知问题 | 完成 | [已知问题](known-issues.zh.md)记录了 Windows 覆盖率通道的环境失败及证据、翻译配对记录过时问题，以及已解决的 app-icons 例外。 |
| 21 | 产物 | 未验证 | 本次审计未解包扫查任何构建出的安装包或软件包，也未在干净机器上做烟雾测试。继承的打包工作流中存在签名与公证步骤（macOS 公证、Windows Authenticode 选项）；`CHANGELOG.md` 记录该版本未发布。 |
| 22 | 注册表 | 缺口 | 尚未发布任何内容，`.github/workflows/` 与 `scripts/release/` 中不存在出处（provenance）配置。`@turbo-agent` npm 作用域的归属、双因素认证状态与包名保留情况无法从本检出验证，本次未验证。 |
| 23 | 回滚 | 未验证 | 不存在已发布的先前版本可供回滚，故在首个版本发布之前回滚路径不可测。 |
| 24 | 卸载 | 部分 | 桌面端卸载行为记录在 `apps/desktop/README.md` 中，包括默认保留主目录（`~/.dsh` 或 `DSH_HOME`）。本次审计未在干净机器上执行卸载。 |
| 25 | 更新日志 | 完成 | `CHANGELOG.md` 载有 `0.3.0-turbo.1 (unreleased)` 条目，写明上游基础提交 `bb6cdc3826`（已验证为 HEAD 的祖先），并声明尚未发布任何内容。 |

## 扫描结果

品牌与命名扫描（2026-12-15 以 `git grep` 计数）：全仓库 `deepseek|dsh` 命中 67,446 行，主要由内部 `dsh-*` 包标识符、提供方名称（`deepseek-official` 路由、`turbo-deepseek-*` 包）、测试夹具、快照与冻结的已归档 Agent Notes 构成。仅 `deepseek` 在产品界面的计数为：`apps` 1,510、`packages` 17,599、`docs/user` 239、`scripts` 1,331。多数命中属于功能标识符或已记录的豁免项（DeepSeek 提供方路由与 `DEEPSEEK_API_KEY`、vendored 的 `@deepseek-ai` 作用域）；(c) 类遗留为深链接分裂与 `NAME = 'turbo'` 标签（第 4 行）以及 GitHub 仓库设置（第 11 行）。`apps`、`packages`、`scripts` 下匹配 `deepseek|dsh` 的文件名共 486 个路径，多为提供方包目录、DeepSeek 功能测试与 `dsh-badge` 等夹具；`apps/desktop/cli/dsh` 仍为遗留命令垫片。图像元数据与构建产物扫描未运行。

待办排查：`git status` 干净，`turbo-agent-work` 无未推送提交，stash 列表为空，本地仅存在 `master` 与 `turbo-agent-work`。playbook 规定的 `upstream-base` 标签不存在；基础提交改记在 `CHANGELOG.md` 中。产品源码（`packages/*/src`、`apps/*/src`、`scripts/*.ts`）中的 `TODO`/`FIXME`/`XXX` 标记共 45 处命中，多为上游所有的延期工作备注，亦在 Agent Notes 中跟踪。可选功能的决策记录在[优化说明](optimizations.zh.md)的“Decisions to revisit with live data”一节。仓库卫生文件 `CODE_OF_CONDUCT.md`、`CODEOWNERS` 与 `CITATION.cff` 不存在；`CONTRIBUTING.md` 与 `SAFETY.md` 存在。

本次审计执行的门禁：`pnpm run verify-third-party-notices` 通过。`pnpm run test:docs` 报告 15 项通过、7 项失败、0 项跳过（56.49s）：类型等价、翻译配对、npm 依赖目录、仓库引用、包 README 摘要、文档标准测试与包 README 局限。每次 `pnpm` 调用还都打印了 Node v24.15.0 对 `^24.22.3 || >=26.13.1` 下限的引擎不支持警告。

## 阻断项与待决事项

1. **无 CI 证据。** `turbo-agent-work` 不存在任何工作流运行记录，分支保护亦未启用。在发布提交上于干净 POSIX 运行器运行必需通道，并在发布前启用分支保护。
2. **本地 Node 低于下限。** v24.15.0 对 `^24.22.3 || >=26.13.1`；且无 `.nvmrc` 或 `.node-version` 固定确切版本。在此修正之前，本地构建、类型检查、代码检查与测试结论不具权威性。
3. **七项 `test:docs` 门禁失败**，以[已知问题](known-issues.zh.md)已跟踪的全仓翻译配对重新记录为首，另有类型等价、依赖目录、仓库引用、README 摘要、README 局限与文档标准测试规范。
4. **深链接命名。** `turbo-agent://` 处处不存在；scheme 分裂于裸 `turbo`（electron-builder）与 `dsh`（打包 macOS 处理器、`main.ts`、文档）之间。三个 CLI 文件仍使用裸 `turbo` 诊断标签。选定一个 scheme，如有需要将另一个作为已记录的兼容处理器保留，并对齐 macOS 签名测试。
5. **GitHub 仓库身份。** Fork 仍名为 `deepseek-harness`，描述为上游描述，主页为 `deepseek.com/harness`。重命名仓库并更新 About 字段，或记录保留上游名称及 README 克隆链接的决定。
6. **无实况基准。** `docs/turbo/live-results.md` 缺失且未运行任何 A/B，故默认启用的整形与去重变换仅有无密钥证据。以专用低额度密钥运行脚本任务 A/B（每臂至少 3 次）后，再引用节省数字或提升任一可选功能。
7. **安全披露工件。** `SECURITY.md` 与 `docs/security/threat-model.md` 不存在。补充私有报告渠道、响应时限与威胁模型，或记录仅以 `SAFETY.md` 作为披露的理由。
8. **机密扫描。** 无 gitleaks 配置、CI 中无扫描步骤，且未运行全历史扫描。安装扫描器，对历史与构建产物扫描，并将其加入 CI。
9. **发布供应链。** 不存在 SBOM 生成与 npm 出处配置，包版本尚未戳记为 `0.3.0-turbo.1`，且 `@turbo-agent` 作用域归属与双因素认证未经验证。首次发布前固定作用域并决定出处方案。
10. **卫生文件与标志母版。** `CODE_OF_CONDUCT.md`、`CODEOWNERS` 与 `CITATION.cff` 缺失，`upstream-base` 标签从未创建，`assets/branding-source/` 无矢量母版。逐项补齐，或在[已知问题](known-issues.zh.md)中记为已接受的缺口。
