# Turbo Agent 发布审计

[English](release-audit.md) | 中文

针对本 Fork 的 Turbo Agent 从零到生产 playbook 的最终验证审计，于 2026-12-17 在 `turbo-agent-work` 分支当时的 HEAD 加上工作区中未提交的智能体团队协作闸门上运行。本记录是针对单个树状态的证据；发布前须在发布提交上重跑。

## 结论

**NOT READY（未就绪）。** 许可证、署名、工作区改名、无密钥令牌基线、主目录迁移以及默认关闭遥测均已就位，本地的构建、类型检查、代码检查、文档与第三方声明门禁现已全部通过。发布被“阻断项与待决事项”一节所列问题阻断：本 Windows 机器上完整单元测试通道仍然失败，`duplication` 门禁因既有重复片段发红，智能体团队协作闸门之后两个 `subagent-spawn-in-process` 快照场景需要在 POSIX 上重录，尚未运行任何实况 A/B 基准测试，且本 Fork 的 GitHub 身份、密钥扫描与安全披露材料仍然缺失。

## 方法与限制

下表每项结论均注明产生该结论的命令或文件，除非该行另有说明，均于 2026-12-17 在本检出中执行。本次审计未发布、未打标签、未推送任何内容，也未更改产品代码。

本次审计未运行的项目包括：干净克隆的构建；任何语言环境下打包后的 CLI 或桌面应用；`gitleaks`（未安装，仓库内无配置）；`pnpm audit` 或 `pnpm licenses list`；图像元数据检查（`exiftool` 不可用）；联网监控下的干净配置会话；以及任何实况提供方基准测试（本环境无 API 密钥）。依赖这些步骤的行标记为**未验证**，不作假定。

## 审计表

| # | 区域 | 状态 | 证据 |
|---|---|---|---|
| 1 | 许可证 | 完成 | `LICENSE` 保留原始 `Copyright (c) 2026 DeepSeek` 行，并新增 Fork 的版权行。`pnpm run verify-third-party-notices` 通过：“THIRD_PARTY_NOTICES.md is up to date.” |
| 2 | 署名 | 完成 | `README.md` 声明“not affiliated with or endorsed by DeepSeek”以及“based on DeepSeek Harness (MIT)”。桌面端 About 致谢（`apps/desktop/src/locale.ts`）与设置中的 About 条目均带有同一署名。 |
| 3 | 品牌文本 | 部分 | playbook 的 grep 结果不为零：`git grep -n -i -E "deepseek\|dsh" HEAD -- . ':!LICENSE' ':!THIRD_PARTY_NOTICES.md'` 返回 68,582 行、11,845 个文件。命中主要来自内部 `dsh-*` 包标识符、提供方名称、测试夹具、快照与冻结的已归档 Agent Notes；分类清单中仍有 209 个文件共 756 处 (c) 类命中（面向用户/模型的 DSH/Harness 文案、旧的桌面端发布文件名、随包的 `dsh-doc` 与 `dsh-upgrade-plugin` 技能名、powered-by 徽标、`deepseek-harness` User-Agent、`DSH Computer Use` 应用名）以及仅有路径命中的资源（`packages/preset/agent-preset/skills/dsh-doc/**`、`packages/preset/agent-preset/skills/dsh-upgrade-plugin/**`、`packages/experimental/skill-badge/assets/dsh-badge.png`、`packages/experimental/cua-macos/native/DSHComputerUse.icns`）待处理。 |
| 4 | 命名 | 完成 | 显示名称“Turbo Agent”、二进制 `turbo-agent` 与 `tbagent`（`apps/cli/package.json`）、作用域 `@turbo-agent`（445 个包清单，`vendor/` 之外无 `@deepseek-ai` 包名）、深链接 scheme `turbo-agent` 与遗留的 `dsh://`（`apps/desktop/scripts/electron-builder-config.mjs`、`apps/desktop/src/main.ts`），以及以 `TURBO_HOME` 为主、`DSH_HOME` 为遗留后备的环境变量，均已就位。前次审计中的裸 `turbo` scheme 与 `NAME = 'turbo'` 标签已修复。仅剩一处文档不一致：`docs/turbo/carve-outs.md` 把 `TURBO_AGENT_*` 列为环境变量前缀，但源码中并不存在该标识符。 |
| 5 | 标志 | 部分 | `assets/branding-source/` 仅含栅格母版 `logo-1024.png` 与一份 README；无 `logo.svg` 与单色版本，且未检查图像元数据（`exiftool` 不可用）。`apps/web/tests/app-icons.spec.ts` 通过。 |
| 6 | 界面文案 | 未验证 | 本次审计未启动应用，故未在每种语言环境下逐屏点检。`verify-client-ui-i18n` 门禁通过（1,630 个客户端 UI 源文件使用语言包托管的文案）。 |
| 7 | CLI | 部分 | `turbo-agent` 与 `tbagent` 二进制已声明，启动器帮助快照已记录 `$TURBO_HOME`。此处未以打包形态执行构建后的 CLI。 |
| 8 | 文档 | 完成 | `pnpm run test:docs` 报告 22 项通过、0 项失败、0 项跳过（50.1 秒）：配对、换行、链接、README 门禁、字数预算、技能元数据与 Agent Note 门禁。前次审计中失败的七项文档门禁已修复。 |
| 9 | 网站与 README 资源 | 部分 | `README.md` 的安装命令与链接指向本 Fork（`ItzRandom23/deepseek-harness`）。GitHub 仓库主页仍指向 `https://deepseek.com/harness`（第 11 行）。 |
| 10 | 包元数据 | 部分 | 工作区包名为 `@turbo-agent/turbo-*`（445 份直接清单，全部在范围内），另有 9 个位于 `packages/typert/generator/tests/fixtures/` 与 `packages/preset/agent-preset/skills/dsh-doc/templates/` 的夹具与模板名称。`CHANGELOG.md` 记录 `0.3.0-turbo.1` 版本戳尚未应用、尚未发布任何内容。 |
| 11 | CI/CD 与 GitHub 设置 | 缺口 | `.github/workflows/` 下有 41 个工作流文件，其中两个仍名为 `dsh-internal-release.yml` 与 `dsh-linux-arm-runtime.yml`，且 41 个文件都引用了上游标识符。第三方 Actions 已从多数使用标签改为多数使用提交 SHA（41 个工作流中 37 个、341 处引用中 331 处）；剩余 10 处标签引用均指向上游内部的 `deepseek-harness/deepseek-harness-check@master`。本 Fork 仓库的描述仍为“DeepSeek Harness: Everything is a Plugin.”，主页仍为 `https://deepseek.com/harness`（`gh repo view`）；分支保护缺失（`gh api` 返回 404 “Branch not protected”）；该分支最近的运行结果为一项失败、一项排队与三项成功。 |
| 12 | 配置与主目录 | 完成 | `TURBO_HOME` 为主，`DSH_HOME` 仍被采纳；没有 `~/.turbo` 时会沿用已存在的 `~/.dsh`，且两个标签在 `agent-instructions` 测试中归类一致。遗留的 `manifest.dsh` 与 `engines.dsh` 键作为已记录的兼容标识符保留。 |
| 13 | 优化项 | 部分 | 开关、测试与默认值与 [optimizations.zh.md](optimizations.zh.md)一致：字节稳定前缀测试、溢出整形、压缩去重、opt-in 的 `tool-lazy-loader` 包、repeat-guard 的 `block` 模式以及默认关闭的廉价子智能体行。两个默认开启的变换只有无密钥证据，没有实况成功率对等测量（第 14 行）。 |
| 14 | 基准测试 | 缺口 | 无密钥基线存在且可重复：355 个录制会话、678,417 个未缓存输入 token、1,073,070 个缓存读取 token、61.3% 缓存命中率（[baseline.zh.md](baseline.zh.md)）。`docs/turbo/live-results.md` 不存在，也未运行实况 A/B；−59.9% 的整形数据是合成夹具，[optimizations.zh.md](optimizations.zh.md)已将其标注为启发式结果，而非实测节省。 |
| 15 | 安全 | 部分 | `SAFETY.md` 明确说明实验状态：尚未进行安全审计，不得视为生产就绪。随包基础层将文件写入限制在工作区，并在危险操作前询问（`packages/bundle/base/cordis.patch.yml`：sandbox 模式 `workspace-write`、审批策略 `ask`），Web UI 默认绑定 `127.0.0.1`。`SECURITY.md`、`docs/security/threat-model.md`、CodeQL/Semgrep 与 SBOM 生成均不存在；主 npm 发布步骤没有签名的发布存证（`.github/workflows/release-publish.yml`、`scripts/release/publish.ts`），原生插件工作流具备 OIDC 能力。 |
| 16 | 密钥 | 缺口 | 未做全历史密钥扫描：`gitleaks` 未安装，仓库无 gitleaks 或 trufflehog 配置，`.github/workflows/` 中也没有密钥扫描步骤。配置中仅以环境变量名引用密钥；本行没有任何内容经扫描器验证。 |
| 17 | 依赖 | 部分 | 锁文件已提交且保持最新（`pnpm install --frozen-lockfile` 无变更即可解析），`verify-third-party-notices` 通过，且存在 `.github/dependabot.yml`。本次审计未运行 `pnpm audit`。`pnpm run duplication` 因七个既有重复片段发红（`ui-settings-models`、`tool-lazy-loader`、`cordis-config-files`、`turbo-baseline`）；智能体团队协作闸门未新增重复片段。 |
| 18 | 遥测 | 完成 | 随包基础层挂载 `session-telemetry-otel` 且模式为 `DISABLED`、无端点，DeepSeek 会话日志贡献器默认关闭；桌面端产品分析需要显式设置 `DSH_PRODUCT_ANALYTICS_OTLP_URL`。未进行联网监控下的干净配置运行。 |
| 19 | 测试与 CI | 缺口 | 本地 `pnpm run build`（10 项门禁）、`pnpm run typecheck`（5 项门禁）、`pnpm run lint`（0 警告 0 错误）、`pnpm run test:docs`（22 项门禁）与 `pnpm run verify-third-party-notices` 均通过。`pnpm run test` 失败：22 个文件、27 个用例失败，69,090 个通过、416 个跳过，用时 3,181.8 秒——涉及 13 个 liveshare 客户端产物用例、3 个 oxlint 合约用例、通道预算、命令路径、插件管理器 SSH 回退、远程配置加载器、3 个 client-ui-forge 用例、worktree 删除、随包 `dsh-doc` 技能、2 个 sandbox-windows-acl runner 用例（其工作区副本已被修改且未提交）以及一个会话持久化代次用例。智能体团队协作闸门之后，两个 `subagent-spawn-in-process` 快照场景同样失败，需要在 POSIX 上重录（[已知问题](known-issues.zh.md)）。该分支没有 CI 运行记录。 |
| 20 | 已知问题 | 完成 | [已知问题](known-issues.zh.md)记录了 Windows 覆盖率通道的环境失败、过期���翻译配对记录、客户端目录扫描失败、智能体团队协作之后的快照重录以及已解决的 app-icons 例外。 |
| 21 | 产物 | 未验证 | 本次审计未解包并扫描任何构建出的安装包或软件包，也未在干净机器上做冒烟测试。继承自上游的打包工作流包含签名与公证步骤；`CHANGELOG.md` 记录该版本尚未发布。 |
| 22 | 注册中心 | 缺口 | 尚未发布任何内容。主 npm 发布步骤没有签名的发布存证，包版本尚未标记为 `0.3.0-turbo.1`，`@turbo-agent` 作用域归属、2FA 与受信任发布者状态无法从本检出验证。 |
| 23 | 回滚 | 未验证 | 尚无已发布的历史版本可供回滚，因此回滚路径在首个版本发布前无法验证。 |
| 24 | 卸载 | 部分 | `apps/desktop/README.md` 记录了桌面端卸载行为，包括默认保留 harness 主目录。本次审计未在干净机器上执行卸载。 |
| 25 | 变更日志 | 完成 | `CHANGELOG.md` 含 `0.3.0-turbo.1 (unreleased)` 条目，标明上游 fork 点，说明尚未发布任何内容，并记录了智能体团队协作闸门的修复。 |

## 扫描结果

2026-12-17 在 HEAD 上以 `git grep` 计数的品牌与命名扫描：`deepseek|dsh` 命中 68,582 行、11,845 个文件；排除 `turbo-agent`、`turbo agent`、`turborepo` 与 `tbagent` 后，裸 `turbo` 扫描剩余 129 行、60 个文件（其余命中为 `turbo` 推理档位标签、`scripts/turbo-baseline.ts` 与审计正文）。路径名匹配 `deepseek|dsh` 的受跟踪路径共 922 个（`apps`、`packages`、`scripts` 下 484 个；`vendor/` 下 0 个）。`vendor/` *内容* 命中 623 行、187 个文件，其中 18 个 `@deepseek-ai` 包清单属于已记录的豁免项。

待办标记扫描：328 行、216 个文件（TODO 218、FIXME 37、XXX 83、HACK 3）；已无 `<YOUR NAME>`、`<your-key>`、`CHANGEME` 或 lorem ipsum 占位符。

构建产物扫描：本检出包含 448 个输出目录（`dist-exe/`、`.dsh-build/`、`apps/web/dist/` 以及 445 个包的 `lib/` 目录）；其中 3,198 个文件仍包含 `deepseek|dsh`，包括 `dist-exe/deepseek-harness-sdk-runtime-win-x64.exe`（已记录的 Python SDK/线缆标识）与提供方包。图像元数据未检查：`exiftool` 未安装。

待收尾扫描：工作区有 457 个变更路径，包括 452 个已暂存的 `.i18n.yaml` 重新记录、两个已暂存的品牌资源 README、本次审计对象（未提交的智能体团队协作闸门）、三个与本次无关的沙箱与技能测试文件修改，以及一个由临时路径未定义的 `tsx` 运行留下的 `undefined/` 目录。该分支没有未推送的提交（`git log origin/turbo-agent-work..HEAD` 为空），也没有 stash；playbook 规定的 `upstream-base` 标签仍不存在，基线提交记录在 `CHANGELOG.md` 中。

## 阻断项与待决事项

1. **完整单元通道在本 Windows 机器上发红。** 3,181.8 秒的运行中有 27 个用例失败，多数是 liveshare 客户端产物用例与 [已知问题](known-issues.zh.md)记录的 Windows 文件锁类别。权威结论由干净 POSIX 运行器上的 CI 给出，而该分支没有 CI 运行记录。
2. **`duplication` 门禁因既有重复片段发红。** `ui-settings-models`、`tool-lazy-loader`、`cordis-config-files` 与 `turbo-baseline` 共七处重复片段；智能体团队协作闸门未新增。
3. **快照场景需要在 POSIX 上重录。** `subagent-spawn-in-process` 场景现在挂载团队夹具，因为关闭团队协同时委派会被扣留；录制需要 `DEEPSEEK_API_KEY` 与干净的 POSIX 检出。
4. **深链接命名。** `turbo-agent://` 与遗留的 `dsh://` 均已注册并作为豁免项记录；裸 `turbo` scheme 未在任何位置注册。
5. **GitHub 仓库身份。** 本 Fork 仍名为 `deepseek-harness`，描述与 `deepseek.com/harness` 主页仍是上游的，且未开启分支保护。
6. **没有实况基准测试。** `docs/turbo/live-results.md` 缺失，也未运行 A/B，因此默认开启的整形与去重变换只有无密钥证据。
7. **安全披露材料。** `SECURITY.md` 与 `docs/security/threat-model.md` 不存在，也没有配置 CodeQL/Semgrep 工作流。
8. **密钥扫描。** 无 gitleaks 配置、CI 中无扫描步骤，也未做全历史扫描。
9. **发布供应链。** 主包族没有 SBOM 生成与签名的 npm 发布存证，包版本尚未标记为 `0.3.0-turbo.1`，`@turbo-agent` 作用域归属与 2FA 未验证。
10. **仓库卫生文件与标志母版。** 缺少 `CODE_OF_CONDUCT.md`、`CODEOWNERS` 与 `CITATION.cff`，`upstream-base` 标签从未创建，`assets/branding-source/` 也没有矢量母版。
11. **文档不一致。** `docs/turbo/carve-outs.md` 声称的环境变量前缀（`TURBO_AGENT_*`）在源码中并不存在；实际名称是 `TURBO_HOME`、`TURBO_AGENTS_HOME` 以及保留的 `DSH_*` 运维前缀。
