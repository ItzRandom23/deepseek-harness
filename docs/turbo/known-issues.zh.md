# Turbo Agent 已知问题

本 fork 中发现但不在此处修复的问题，均附证据。某阶段内修复的问题随该阶段一并提交，不会进入本页。

[English](known-issues.md) | 中文

### 本 Windows 机器上完整覆盖率通道因环境原因发红（Phase 5）

- **症状：** 在本 Windows 机器上用 Node 24.22.3 运行 `pnpm run test:coverage`，失败集中于 `packages/experimental/client-ui-forge`、`packages/experimental/worktree`、`packages/boot/plugin-market`（repository-cache）与多个桌面套件，即使同一套件单独或小批量运行时通过。
- **证据：** 相同套件单独运行或小批量运行时通过（`session-telemetry-otel`、`migrate-sessions-to-v4`、废弃 API 清单、app-boot 套件）。残余失败表现为临时目录删除时的 `EBUSY: resource busy or locked`、git/worktree 操作的 5 秒超时，以及 `upload-with-credentials` 需要未安装的 PowerShell 7（`pwsh`，本机只有 Windows PowerShell 5.1）。`scripts/release/pack.spec.ts` 的拒绝还取决于本地构建是否已暂存 `apps/cli/docs`，因此随本地构建状态翻转。
- **不在此处修复的原因：** 这些是主机环境限制（Windows 文件锁定、缺 `pwsh`、并行 worker 下的磁盘速度），不是 fork 回归；CI 的 POSIX 通道负责该门禁。修复它们意味着削弱上游测试同步，超出更名范围。
- **全量套件分类（2026-12-16，本机 Node 26）：** `pnpm run test` 报告失败 767 项、通过 68,314 项。按签名：505 项测试超时、87 项 `EBUSY` 锁定失败、16 项与 `pwsh` 相关，另有 `ENOTEMPTY`/`ENOENT` 清理竞态——即上面的环境类别。其余断言失败是负载级联，单独运行均通过（工作流形状规范、打包规范），另有该轮修复的过期期望（typert 横幅快照、打包夹具作用域名称、python-sdk 干运行引号）。该次运行未发现 fork 功能工作相关的问题。
- **图标例外（已解决）：** 真实 logo 素材已放入 `assets/branding-source/`（母版 `logo-1024.png`）；桌面 tile SVG 现在将栅格母版嵌入渲染管线裁切的阴影/artwork 组中，`apps/web/tests/app-icons.spec.ts` 已通过。若日后需要可缩放源文件，再另行绘制矢量版本。

### 自重品牌以来全仓双语配对记录过期

- **症状：** 全仓的 `verify-translation-pairing` 检查（由 `doc-sync` 运行）报告 459 个过期配对文件、8,278 个未同步段落（2026-12-15 测量）：记录中的段落键仍是重品牌前的标题路径（来自旧的 `@deepseek-ai/dsh-*` 包标题），而文档本身已更名。被 fork 提交触及的配对会在该提交中重新记录（Phase B 已重新记录其编辑过的配对），因此暂存区的提交前钩子保持绿色。
- **不在此处修复的原因：** 全仓重新记录每个配对是一项与任何单个阶段无关的机械清扫；盲目执行还会把重品牌以来积累的任何中英内容漂移一并盖章。它应当作为独立的评审变更落地：先使中文镜像与当前英文对齐，再重新记录。
- **修复方式：** 对每对过期配对，先使中文镜像跟上当前英文（多数配对只需重新记录哈希），然后在一个专用提交中全仓运行 `pnpm run verify-translation-pairing --write`。成本/风险估计（2026-12-15）：需审查 459 个伴随记录文件与 8,278 个段落；盲目 `--write` 会在不对齐中文镜像的情况下盖章重品牌以来积累的任何中英漂移，且生成的 diff 会淹没全仓未来的追责。执行前须经所有者明确批准。

### 上游 PR 治理工作流在本 fork 上尚不能通过（Phase A/B CI）

- **证据（草稿 PR #1，2026-12-15）：** `Policy` 与加权审批工作流以 `startup_failure` 结束，因为基分支定义调用上游内部的 `deepseek-harness-check@master` action，本 fork 访问返回 404。`Issue policy` 因解析 `GET /repos/deepseek-harness/deepseek-harness/pulls/1`（404）失败。`Issue lifecycle` 因“The 'client-id' input must be set”失败，因为本 fork 未配置 GitHub App 凭据。串行 CI 通道（`node 24 / static`、build、coverage）指向自托管 runner 标签 `dsh-ubuntu-24-04-16core`，本 fork 无任何 runner 带有该标签。
- **不在此处修复的原因：** 每项都需要所有者侧的 GitHub 配置——App 凭据、注册自托管 runner 或设置托管故障转移仓库变量，或决定替换上游内部 action。runner 决策推迟到 Phase G 复审。

### CI Python 运行时构建在 resource helper 处失败（Phase A CI）

- **症状：** CI Python 通道在 linux-x64 与 win-x64 node24 腿上发红：`scripts/build-exe-for-python-sdk.ts` 在“resource helper imports”处失败，暂存的 prepare bundle 抛出 `Cannot find module '../package.json'`（`MODULE_NOT_FOUND`）。
- **证据：** 草稿 PR #1 的 CI Python 运行日志，2026-12-15。`python/sdk-runtime/src/deepseek_harness_runtime/runtime/node/` 下的暂存运行时树由该构建脚本生成、源码检出中不存在，因此该失败只能通过发布构建路径复现；本环境未捕获该通道在上游基础提交上的 CI 结论。
- **不在此处修复的原因：** 隔离运行时重品牌后哪个暂存步骤不再将 `package.json` 放到 bundle 旁，属于 Phase B 文档门禁范围之外的打包调查。已跟踪待专门修复。

### 客户端目录验证在 CI 之外全仓失败（既有问题）

- **症状：** `pnpm run verify-client-catalog`（及其生成器）报告 461 项同一类别的契约违规——注册指向没有任何 SlotMap 合并声明的 slot——涉及本 fork 未触及的包，包括 `settings.section` 本身。
- **证据：** 2026-12-16 在暂存全部提供商门禁/品牌变更（变更前的 HEAD）与应用变更后输出均为相同的 461 项违规；品牌注册仅以同一通用类别出现在其中，与数百个未触及的包相同。
- **不在此处修复的原因：** 该扫描似乎需要本 Windows 检出无法以与 CI 相同方式生成的契约构建状态，或其本身存在全仓盲点。无论哪种，都不是近期功能工作导致的；在有人将其作为本地合并信号之前，应先专门调查该工具问题。
