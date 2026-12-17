# Branding source

English | [中文](README.zh.md)

`logo-1024.png` is the Turbo Agent master mark (user-supplied artwork, 1254px original resized to 1024, white corners removed to transparency, corners intersected with the install-tile radius of 230 units). It is the single source for every shipped icon:

- `apps/desktop/resources/icon.svg` embeds it as the tile artwork; `pnpm --filter @turbo-agent/turbo-web-frontend run render:app-icons` derives the Web install icons (`apps/web/public/`).
- `apps/desktop/resources/icon.png`, `icon-windows.png`, and `icon-macos.png` are the same master at desktop sizes (1104 canvas with the tile inset at 40,32 for `icon.png`).
- `icon-windows.svg` embeds a 512px copy behind a `tray-glyph` group; `pnpm --filter @turbo-agent/turbo-desktop run render:tray-icon` derives `tray-windows.ico`.
- The sidebar mark (`packages/client/ui-brand-official/src/client/assets/logo.png`, 256px) and the Web favicons are downscales of the same master.

To change the mark, replace `logo-1024.png` here, rebuild the embedding SVGs from it, and rerun the two render commands above.
