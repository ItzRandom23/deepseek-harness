# 品牌检查

[English](README.md) | 中文

重新构建的未打包桌面应用以干净配置、被阻断的外部代理、无账户、无提供方启动。通过 Playwright 读取并截取了 Electron CDP 实时页面。

- 变更前，欢迎渲染器显示已移除的 DeepSeek 鲸鱼/文字标志，以及 Sign in / Add API Key / Set up later 选项。重写后旧路径已删除。
- 变更后：`welcome-light.png` 和 `welcome-dark.png` 显示 Turbo Agent 描边组合标志、"Welcome to Turbo Agent"、"Do more with fewer tokens"、"Add API Key" 和 "Set up later"。
- 点击 Add API Key 后，主页面打开 Settings → Models，见 `provider-setup.png`。重新构建的页面没有 Sign in 控件。

尚未捕获：About 对话框、系统标题栏、Web 加载屏幕和安装程序/MSIX 图标截图。鲸鱼运行状态资源仍需替换。

`before-home-heading.png` 是带 "Into the Unknown" 和 "Preview" 的旧主页；`home-after.png` 是重新构建的主页，显示配置的启动问候语 "Ready when you are"、"Beta" 徽章和 Turbo Agent 标志。标语移入 `turbo.config.json` 后，深色/浅色欢迎截图已刷新。

`home-bolt-{light,dark}-{start,mid,end}.png` 显示 Turbo Agent 点阵闪电开场动画；`home-bolt-light-reduced.png` 是减弱动态效果状态。实现、测得的渲染器任务耗时及限制见 [home-animation.md](../home-animation.md)。
