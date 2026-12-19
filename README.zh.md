# Turbo Agent

[English](README.md) | 中文

Turbo Agent 是一个开源 agent harness（智能体框架）。它与 DeepSeek 无隶属或背书关系。

它构建于**一切皆插件**的架构之上，由 [Cordis](https://github.com/cordiverse/cordis) 驱动，其设计参见论文 [_A Programming Paradigm for Spatiotemporal Composability_](https://arxiv.org/abs/2608.25512)。

文档：[https://github.com/ItzRandom23/deepseek-harness/](https://github.com/ItzRandom23/deepseek-harness/)

## 开发者预览

Turbo Agent 处于 _开发者预览_ 阶段，正在快速迭代。**未来将出现破坏兼容性的变更。**

运行本项目前，请阅读[安全说明](SAFETY.zh.md)。

<a id="run"></a>

## 运行

### 通过 `npm` 运行

安装 `Node.js`，然后运行：

```sh
npx --package=@turbo-agent/turbo turbo-agent web
```

该命令默认会在 `http://127.0.0.1:3080` 启动 Web UI，本机启动时还会用默认浏览器打开页面。通过 SSH 启动时只打印宿主机 URL，因为本地转发地址由 SSH 客户端或编辑器持有。传入 `--no-open` 可仅运行服务器而不打开浏览器。详见 [Web UI 指南](docs/user/guide/index.zh.md)。

<a id="run-from-source"></a>

### 从源码运行

如需从仓库源码运行：

```sh
git clone https://github.com/ItzRandom23/deepseek-harness.git
cd deepseek-harness
pnpm install
pnpm run build
pnpm turbo-agent web
```

`pnpm run build` 会准备仓库产物。`pnpm turbo-agent web` 会直接使用这些已构建产物，不会重新构建。

## 社区与支持

- 通过 [GitHub Discussions](https://github.com/ItzRandom23/deepseek-harness/discussions) 提交反馈或 bug 报告。
- 为你的插件仓库添加 [`dsh-plugin`](https://github.com/topics/dsh-plugin) 话题，便于被发现。

## 参与贡献

参见 [CONTRIBUTING.md](CONTRIBUTING.zh.md)。

## 开发

请先阅读[开发指南](docs/development.zh.md)与[架构文档](docs/architecture.zh.md)。

`pnpm run dev:web` 会在一个终端里完成构建、启动，并在源码修改时重建 client bundle；`make help` 列出 Web 与 Desktop 对应的 Make target。完整表格见开发指南的「应用命令」一节。

面向 agent：请遵循 [AGENTS.md](AGENTS.md)。

## 与上游的差异

Turbo Agent 与上游 DeepSeek Harness 的差异包括：品牌（Turbo Agent 名称、`turbo-agent`/`tbagent` CLI、`~/.turbo` home 并回退 `~/.dsh`、不随附遥测端点、会话日志上传默认关闭）、token 优化（见下文），以及兼容性保留（vendored `@deepseek-ai/cordis` 作用域与 DeepSeek 提供方路由/密钥保持原名，使既有设置与会话继续加载）。上游写出的会话数据可原样加载；已发布会话中重品牌前的 plugin 来源名仍由格式迁移识别。

完整对比见[《Turbo Agent 与 DeepSeek Harness 的差异》](docs/turbo/differences-from-upstream.md)。

## Token 优化

[docs/turbo/optimizations.md](docs/turbo/optimizations.md) 记录了提示词缓存稳定性、工具输出整形、压缩时去重、工具按需加载与模型路由，并在 [docs/turbo/baseline.md](docs/turbo/baseline.md) 中提供无密钥基线。[docs/turbo/live-results.md](docs/turbo/live-results.md) 中的实时对比尚未运行，因此不声明实时节省或任务成功率持平。每轮 token 统计在 Web UI 的上下文计量器中展示。

## 基于

Turbo Agent 基于 DeepSeek Harness（MIT），原作者为 DeepSeek AI。原版权声明保留不变，见 [LICENSE](LICENSE)。

## 许可证

[MIT](LICENSE)

第三方依赖及其许可证见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
