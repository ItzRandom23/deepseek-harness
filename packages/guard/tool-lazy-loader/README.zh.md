---
description: "重量工具的按需加载：延迟工具在模型搜索并加载之前不出现在 agent 的工具列表中，供配置部署工具面的用户与维护者参考。"
kind: "package-reference"
---

# @turbo-agent/turbo-tool-lazy-loader

[English](README.md) | 中文

## 概要

本包让已配置的重量工具不出现在每个新 agent 的工具列表中，因此在任务真正需要它们之前，其 schema 不产生任何 token 成本。模型通过 `search_tools` 发现延迟工具，并通过 `load_tools` 按确切名称加载；已加载的工具从下一步起加入该 agent 的列表。加载是 agent 级别的：子 agent 与新 agent 一样以相同的延迟集合开始。随附基础 bundle 以空延迟列表挂载本插件，此时它完全不起作用；部署方在自己的 profile patch 中列出工具名即可启用。

## 目录

- [使用本包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [进一步阅读](#further-exploration)
- [模型体验](#model-experience)
- [已知限制与待办](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

-----

<a id="use-this-package"></a>
## 使用本包

当部署的工具列表包含大多数任务从不调用的工具时挂载本插件——这些 schema 会在每次请求时重复发送，延迟它们可以消除固定的单请求成本。当每个工具都被大多数任务使用，或模型已自行按需加载工具时跳过它（配置了 `toolLoading: on-demand` 的 MCP 服务器正是如此）。

### 何时选择

为工具面庞大且稳定、长尾明显的场景选择它：只有部分任务需要的 schema昂贵工具。当每个工具几乎在每个会话都被使用时避免使用——搜索加加载往返每次都要多一步——也避免用于任务首个回复就需要的工具，因为已加载的工具只能从下一步开始调用。

### 配置延迟工具

在你的 profile patch 中替换随附行的配置：

```yaml
- id: tool-lazy-loader
  name: '@turbo-agent/turbo-tool-lazy-loader'
  config:
    defer: ['tool_heavy_a', 'tool_heavy_b']
    catalogDescriptionMaxLength: 160
```

| 字段 | 默认值 | 含义 |
|---|---|---|
| `defer` | `[]` | 在加载前对新 agent 隐藏的工具名。为空时完全禁用插件（无加载工具、无限制）。 |
| `catalogDescriptionMaxLength` | `160` | `search_tools` 显示的每个延迟工具描述的最大字符数。 |

无效配置在启动时报错：`defer` 条目重复或为空、延迟 `search_tools` 或 `load_tools` 本身、或目录上限小于 4。命名一个尚未注册的工具在加载时被接受（部署之后可能注册它）；此时搜索与加载都会报告没有这样的已注册延迟工具。生成的[配置目录](../../../docs/config-catalog.zh.md#turbo-agentturbo-tool-lazy-loader)记录了所有接受的字段。

### 你所得到的功能

- **延迟 schema 从不发送。** 每个 agent 创建时都会带上对延迟名称的拒绝限制，因此这些工具的 schema 及其 guidance 段都不会出现在它的请求中。
- **按需发现。** `search_tools` 用关键词匹配该 agent 尚未加载的延迟工具，并为每个匹配返回一行有上限的摘要。空查询列出所有未加载的延迟工具。
- **按确切名称加载。** `load_tools` 将具名工具从该 agent 的拒绝中解除；它们从下一步起可调用，重复加载已加载的工具是无操作成功。未知名称使调用失败，并列出已注册的延迟工具。
- **agent 级隔离。** 加载仅作用于单个 agent 且只存于内存：另一个 agent、子 agent 或恢复的会话都会从完整的延迟集合重新开始。卸载插件或释放 agent 会解除它持有的所有限制。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现细节——点击展开</summary>

### 设计概念

本插件是限制管理器，而不是注册表的分叉。在 `agent/created` 时，它记录 agent 级的懒加载状态，并应用 `agent.ctx.tools.restrict({ deny })`，拒绝尚未加载的名称；注册表自身的组合随后会把这些工具（及其 guidance）从该 agent 的步骤中隐藏，而其他每个 agent 保持各自的集合不变。`load_tools` 将名称移入该 agent 的已加载集合，并用更小的拒绝集重新应用限制，于是下一次 `ToolStep` 捕获即包含这些工具，循环按惯例为支持历史内工具变更的路由记录 tool-addition。在插件挂载之后注册的延迟工具同样被拒绝，因为该拒绝按名称声明，与是否有工具提供无关。

### 源码地图

| 文件 | 作用 |
|---|---|
| [`src/index.ts`](src/index.ts) | 插件入口：`Config` schema、严格校验、agent 级限制、`search_tools`/`load_tools` 定义 |

</details>

-----

<a id="further-exploration"></a>
## 进一步阅读

当包级契约不够用时，阅读这些页面。它们从工具流水线延伸到完整的配置与 guard 组地图。

- [工具子系统参考](../../../docs/subsystems/tools.zh.md)——本插件组合的注册表、`ToolStep`、限制与执行流水线。
- [生成的配置目录](../../../docs/config-catalog.zh.md#turbo-agentturbo-tool-lazy-loader)——每个接受的配置字段及其源码声明。
- [guard 组地图](../README.zh.md)——同组的 guard 包。

-----

<a id="model-experience"></a>
## 模型体验

### 延迟工具搜索

#### 模型所见

`search_tools` 为每个匹配的延迟工具返回一行，描述取其第一行并设上限：

##### 搜索结果

```markdown
- <tool_name>: <one-line description>
```

无匹配时，结果会说明这一点，并指出用 `load_tools` 加载。搜索不会暴露任何延迟 schema。

#### Token 影响

每次搜索产生一条小结果；延迟 schema 本身在加载前不出现在任何请求中。

#### KV Cache 影响

作为工具结果追加到保留历史中；请求前缀不变。

### 延迟工具加载

#### 模型所见

`load_tools` 确认已加载的名称；工具本身从下一步起可调用：

##### 加载确认

```markdown
Loaded: <tool_name>. Available from the next step.
```

重复加载已加载的工具会改为确认已加载状态。未知名称使调用失败，并列出已注册的延迟工具。

#### Token 影响

每个已加载工具的 schema 会加入该 agent 之后的每次请求；延迟那些没有任务加载的工具，可在每次请求中省下其完整 schema 成本。

#### KV Cache 影响

工具列表在下一步发生变化：支持历史内工具追加的路由会追加一条 tool-addition 并保留缓存前缀；其他路由会重新声明完整列表。因此加载以一次声明变更换取每请求的 schema 节省。

<a id="known-limitations-and-deferred-work"></a>
## 已知限制与待办

这些限制界定了加载器不适用的场景。它们是当前的包约束，不是任务清单。

- **已加载状态仅限单个 agent 且只存内存**——子 agent 与重启后的会话会重新完全延迟，即使父会话或重启前会话已加载过某工具。
- **一步延迟**——已加载工具只能从下一步开始调用；立即需要延迟工具的任务要多一次往返。
- **没有自动加载**——模型必须主动搜索与加载；从不搜索的模型永远得不到延迟工具。
- **拒绝只作用于继承工具**——若 agent 自身作用域注册了某延迟工具，它仍可见，这是注册表限制的既定语义。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>供维护者参考的工作上下文——点击展开</summary>

无。

</details>
