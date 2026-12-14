# Turbo Agent 已知问题

本 fork 中发现但不在此处修复的问题，均附证据。某阶段内修复的问题随该阶段一并提交，不会进入本页。

[English](known-issues.md) | 中文

### `verify-cordis-config` 在 `apps/cli/tests/profiles/acp/cordis.yml` 失败（仅 Windows，既有问题）

- **症状：** 在 Windows checkout 上，`pnpm run verify-cordis-config` 恰好报告一个错误：`apps\cli\tests\profiles\acp\cordis.yml: root must be a Loader entry array`；在 POSIX 上该门禁通过。
- **根因：** 该路径是 git symlink（模式 `120000`），指向 `snapshots/acp/escalation-approved/cordis.yml`。在 `core.symlinks=false`（未启用开发者模式/无管理员权限）时，git 将其物化为一个仅含目标路径字面文本的 59 字节普通文件。该门禁（`scripts/verify-cordis-config.ts`）把它解析为 YAML 标量字符串而非数组。在 POSIX 上它解引用为目标的 12 条 Loader 条目数组，因而通过。
- **上游证据：** 在基线提交 `bb6cdc3826`，该 symlink blob、`scripts/cordis-config-files.ts` 的发现 glob 与根形态检查均与当前分支逐字相同；fork 对 `verify-cordis-config.ts` 的差异只重命名了 chooser/tool-registry 包常量。symlink 目标内部的快照包更名只改插件名称，不改变根形态，不可能影响此错误。
- **不在此处修复的原因：** 这是上游门禁在 Windows checkout 上如何跟随 symlink 的限制，不是重塑品牌的回归。修复意味着更改共享门禁/发现语义，应当由上游负责；fork 的范围是更名。本地变通：启用 Windows symlink（开发者模式、`core.symlinks=true`）并重新 checkout，或在 POSIX/CI 上运行此门禁。
- **上游的修复方式：** 让门禁感知 symlink——例如在 `cordisConfigFiles`/校验循环中检测 symlink（或解析结果为单个相对路径），改为校验解析后的目标；或用真实的 Loader include 条目替换该 symlink，使存根文件本身在所有平台上都是有效的条目数组。
