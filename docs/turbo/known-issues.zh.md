# Turbo Agent 已知问题

本 fork 中发现但不在此处修复的问题，均附证据。某阶段内修复的问题随该阶段一并提交，不会进入本页。

[English](known-issues.md) | 中文

### 本 Windows 机器上完整覆盖率通道因环境原因发红（Phase 5）

- **症状：** 在本 Windows 机器上用 Node 24.22.3 运行 `pnpm run test:coverage`，失败集中于 `packages/experimental/client-ui-forge`、`packages/experimental/worktree`、`packages/boot/plugin-market`（repository-cache）与多个桌面套件，即使同一套件单独或小批量运行时通过。
- **证据：** 相同套件单独运行或小批量运行时通过（`session-telemetry-otel`、`migrate-sessions-to-v4`、废弃 API 清单、app-boot 套件）。残余失败表现为临时目录删除时的 `EBUSY: resource busy or locked`、git/worktree 操作的 5 秒超时，以及 `upload-with-credentials` 需要未安装的 PowerShell 7（`pwsh`，本机只有 Windows PowerShell 5.1）。`scripts/release/pack.spec.ts` 的拒绝还取决于本地构建是否已暂存 `apps/cli/docs`，因此随本地构建状态翻转。
- **不在此处修复的原因：** 这些是主机环境限制（Windows 文件锁定、缺 `pwsh`、并行 worker 下的磁盘速度），不是 fork 回归；CI 的 POSIX 通道负责该门禁。修复它们意味着削弱上游测试同步，超出更名范围。
- **图标例外（已解决）：** 真实 logo 素材已放入 `assets/branding-source/`（母版 `logo-1024.png`）；桌面 tile SVG 现在将栅格母版嵌入渲染管线裁切的阴影/artwork 组中，`apps/web/tests/app-icons.spec.ts` 已通过。若日后需要可缩放源文件，再另行绘制矢量版本。

### 自重品牌以来全仓双语配对记录过期

- **症状：** 全仓的 `verify-translation-pairing` 检查（由 `doc-sync` 运行）报告数千个未同步段落，均为自重品牌以来无人编辑过的配对：记录中的段落键仍是重品牌前的标题路径（来自旧的 `@deepseek-ai/dsh-*` 包标题），而文档本身已更名。被 fork 提交触及的配对会在该提交中重新记录，因此暂存区的提交前钩子保持绿色。
- **不在此处修复的原因：** 全仓重新记录每个配对是一项与任何单个阶段无关的机械清扫；盲目执行还会把重品牌以来积累的任何中英内容漂移一并盖章。它应当作为独立的评审变更落地：先使中文镜像与当前英文对齐，再重新记录。
- **修复方式：** 对每对过期配对，先使中文镜像跟上当前英文（多数配对只需重新记录哈希），然后在一个专用提交中全仓运行 `pnpm run verify-translation-pairing --write`。
