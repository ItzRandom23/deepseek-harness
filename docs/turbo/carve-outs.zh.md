# Turbo Agent 兼容豁免项

[English](carve-outs.md) | 中文

本 fork 刻意保留的上游 DeepSeek Harness 名称及其原因。其余一切用户可见名称均遵循 Turbo Agent 命名标准：显示名称“Turbo Agent”、二进制 `turbo-agent`/`tbagent`、npm 作用域 `@turbo-agent`、以 `TURBO_AGENT_*` 为前缀且以 `TURBO_HOME` 为主的环境变量，以及 `turbo-agent://` 深链接 scheme。某一项只有在其兼容理由消失且迁移测试证明旧数据仍能加载后，才可移出本清单。

## 豁免项

- **DeepSeek 提供方路由与 `DEEPSEEK_API_KEY` / `DEEPSEEK_BASE_URL`。** 这些名称标识外部服务，而非产品品牌。改名会破坏按名称引用的已存提供方配置与凭据。
- **`vendor/` 下 vendored 的 `@deepseek-ai` 包作用域。** Cordis 框架以源码 vendored 并沿用其上游作用域重新发布。改名会让每个消费者无谓地搅动；`vendor/README.md` 记录上游提交与本地修改。
- **遗留主目录与清单标识符：`DSH_HOME`、`~/.dsh` 后备、`manifest.dsh`（`dsh.profile`、`dsh.bundle`）与 `engines.dsh`。** 重品牌前写入的 profile、会话与插件清单带有这些键。加载器将其读作兼容别名，使现有主目录与 profile 继续工作；存在时以 `TURBO_HOME` 与 `~/.turbo` 为主。
- **桌面端安装的 PATH 命令名 `dsh`（启动器 `bin/dsh`、`bin/dsh.cmd`）。** Electron 应用安装此命令供终端使用，其卸载所有权记录以该名称为键，因此改名须与卸载所有权迁移一并进行，不零敲碎打。npm CLI 二进制仍为 `turbo-agent`/`tbagent`。
- **遗留 `dsh://` 深链接 scheme（与 `turbo-agent://` 并存）。** 重品牌前生成的链接、快捷方式与浏览器登录完成页使用 `dsh://open`。两种 scheme 均已注册（打包应用、macOS 开发启动器、Windows 安装器），并共同命中 `apps/desktop/src/main.ts` 中同一个精确匹配处理器，该处理器只聚焦主窗口——深链接从不携带动作或载荷。裸 scheme `turbo://` 被拒绝、不在任何地方注册。
- **Python 双模块名（`deepseek_harness` 实现模块加 `turbo_agent` 包）。** 现有 Python 消费者导入 `deepseek_harness`；`turbo_agent` 包是已记录的新名称。移除旧模块须等部署方导入遥测支持——默认不收集任何遥测——或大版本证明该破坏合理。
- **实验性 inspector 的合成源（`dsh://host`、`dsh://cordis`）。** 实验性 inspector worker 内部的 Chrome DevTools Protocol 文档 URL。它们不是操作系统注册的 scheme，用户输入也不会到达此处；在实验包中改名只是表面搅动。
- **MIT 署名与“基于 DeepSeek Harness”的致谢。** MIT 许可证要求保留原始版权声明，README、About 界面与 `LICENSE` 均原样带有“与 DeepSeek 无隶属或背书关系”的声明。这些字符串是法律记录，不是品牌遗留。
