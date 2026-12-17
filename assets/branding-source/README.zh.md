# 品牌源文件

[English](README.md) | 中文

`logo-1024.png` 是 Turbo Agent 的主标识（用户提供的原始图稿，1254px 原图缩放为 1024px，白色角部转为透明，并与 230 单位的安装图标圆角半径相交）。所有随附图标的唯一来源都是它：

- `apps/desktop/resources/icon.svg` 将其嵌入为图标块图稿；`pnpm --filter @turbo-agent/turbo-web-frontend run render:app-icons` 由此生成 Web 安装图标（`apps/web/public/`）。
- `apps/desktop/resources/icon.png`、`icon-windows.png` 和 `icon-macos.png` 使用同一主图，以桌面尺寸输出（1104 画布，图标块在 40,32 处内缩，生成 `icon.png`）。
- `icon-windows.svg` 在 `tray-glyph` 组后嵌入 512px 副本；`pnpm --filter @turbo-agent/turbo-desktop run render:tray-icon` 由此生成 `tray-windows.ico`。
- 侧边栏标识（`packages/client/ui-brand-official/src/client/assets/logo.png`，256px）和 Web favicon 都是同一主图的缩小版。

如需更改标识，请在此替换 `logo-1024.png`，从它重新生成内嵌 SVG，并重新运行上述两个渲染命令。
