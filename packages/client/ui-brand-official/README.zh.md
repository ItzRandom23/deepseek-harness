---
description: "供官方客户端构建使用的 Turbo Agent 官方侧栏品牌。"
kind: "package-reference"
---

# @turbo-agent/turbo-client-ui-brand-official

[English](README.md) | 中文

## 概述

本包让以 `official` profile 构建的客户端显示 Turbo Agent 侧栏品牌图形：鱼形标志与去除独立标记后的字标。随产品提供的 Web 与 Desktop 组合默认加载本包。其他构建 profile 保留原有品牌。首屏标志仍使用来自 `ui-conversation` 的动画鱼回退。本包只提供浏览器呈现，不增加模型请求。

## 目录

- [使用本包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [进一步探索](#further-exploration)
- [模型体验](#model-experience)
- [已知限制与延期工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

-----

<a id="use-this-package"></a>
## 使用本包

随产品提供的 Web 与 Desktop 组合已挂载本插件。`official` 客户端构建会注册 Turbo Agent 侧栏图形；其他构建无需额外安装或启用。

### 选择 profile

`DSH_CLIENT_BUILD_PROFILE` 决定渲染哪个品牌。`official` 构建显示官方侧栏标志和名称；任何其他取值都让外壳回退——鱼形标志与本地构建标签——保持原样。会话首屏无论 profile 如何都显示来自 `dsh-client-ui-conversation` 的动画首屏鱼，因为这个回退本身就是官方标志。两种情况下插件都会照常加载并通过校验；只有侧栏图形注册受 profile 门控。

### 替换品牌

自有身份的部署不组合本包，而是组合另一个占据侧栏 slot——以及本包留给回退的首屏标志 slot——的包。占据 slot 是唯一的组合路径；品牌图形身份不可配置。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现细节——点击展开</summary>

两个填充作为一组声明感知的注册安装：嵌套的 `ctx.slots.inject()` 调用等待侧栏声明，因此无论本行在声明者之前还是之后激活，这组注册都能工作；声明消失时两个填充一并撤回，HMR 期间也不会留下残缺的品牌混合。注册仅在 `official` 构建 profile（`DSH_CLIENT_BUILD_PROFILE`）下进行；标志与名称组件位于 [`src/client/Brand.tsx`](src/client/Brand.tsx)，浏览器半部是 [`src/client/index.ts`](src/client/index.ts)，node 半部是空的 Loader 席位。浏览器标题是构建环境的事（`DSH_CLIENT_TITLE`），不在 slot 系统之内。

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

当品牌面不够用时，阅读这些页面。它们从本包占据的 slot 延伸到渲染外壳。

- [ui-sidebar](../ui-sidebar/README.zh.md)——声明 `sidebar.brand.mark` 与 `sidebar.brand.name` 并渲染其回退。
- [ui-conversation](../ui-conversation/README.zh.md)——在首屏声明 `conversation.hero.brand.mark` 以及本包保留的首屏回退。
- [Web 客户端架构](../../../docs/subsystems/web-client.zh.md)——浏览器 plugin 行如何加载并注册 slot。

-----

<a id="model-experience"></a>
## 模型体验

无，因为本包仅提供浏览器呈现；这里的内容不会进入任何模型请求。

#### KV Cache 影响

无；本包既不组装也不发送提供方请求。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>


这些限制界定了品牌呈现的提供方式。它们是当前的包约束，不是品牌设计比较或任务清单。

- **单一填充组**——备选呈现应放在占据相同 slot 的另一个 Cordis 包中。
- **浏览器标题独立**——`DSH_CLIENT_TITLE` 在构建时选择标题文本，而不是通过 UI slot。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者的工作上下文——点击展开</summary>

无。

</details>
