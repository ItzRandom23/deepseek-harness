# Home animation investigation and implementation

## Original whale (historical)

At the current branch base, the former home whale already had to be removed by the rebrand commit. Its source was `packages/client/ui-brand-official/src/client/home-whale/`: `PixelWhale.tsx`, `PixelWhale.module.css`, `artwork.ts`, `code-fill.ts`, and `renderer.ts`, with `assets/breach-atlas.webp`. The rebrand deleted those files and the old e2e suite still referenced the missing `[data-home-whale]` surface.

The old effect was a canvas layer bundled as a 137-frame, 192 × 108 cell WebP atlas in 12 columns. `attachPixelWhale` drew the atlas as circles on a `<canvas>` with `requestAnimationFrame` and a configurable frame-rate cap. Clicking blank home space alternated grayscale dots and code-text fills; it was not an automatic page-load intro and had no separate loading-screen use. The canvas was registered through `conversation.hero.frame` and rendered only when `hero` was true, below the Conversation content. The old CSS used `opacity: 0.18` and `filter: grayscale(1)`.

The upstream source is MIT and may be reused, but its whale artwork, frame atlas, and frame data must not ship. That atlas and the old whale raster were removed. The remaining Chat running-status whale was also replaced by the Turbo Agent mono mark: an SVG mask with a small CSS pulse, a current-color static SVG fallback, and reduced-motion/forced-colors handling.

## New bolt streak

`ui-brand-official/src/client/home-bolt/HomeBolt.tsx` registers on the existing `conversation.hero.frame` HOC slot. It appears only on the blank standalone home (`hero === true`) in the shipped Web and Desktop distributions; it does not appear on loading screens, active Conversations, embedded views, or other routes.

The dot pattern is generated at runtime from the packaged `turbo-agent-icon.svg`, which is a copy of `assets/branding-source/logo.svg`. The renderer rasterizes that local SVG into a 256 × 256 offscreen canvas, reads RGBA pixels, and samples a 96 × 96 grid. A cell becomes a dot only where maximum channel brightness times alpha is at least 0.25; this selects the bright Turbo Agent bolt and rejects the dark tile. Dots use 28% of the cell size as their radius. The source is local and adds no network request.

The intro's `requestAnimationFrame` loop eases the mark from just beyond the right edge to its centered resting position over 1.5 s, with three trailing copies behind it. `BOLT_ARTWORK.frameRate` is 30 and the paint condition skips frames closer than 1000/30 ms apart. The text sits above the canvas at its negative `z-index`; the intro peak alpha is 0.17 and the resting alpha is 0.055. The canvas color comes from `--dsw-alias-label-secondary`, so it follows the theme rather than hard-coded colors.

The loop runs only during the intro. After the final frame it paints the static mark and cancels all animation frames. Page visibility pauses and resumes an in-progress intro. `prefers-reduced-motion: reduce` begins in the static state and never schedules animation frames. The `homeAnimation.enabled` and `homeAnimation.playOncePerLaunch` booleans live in `turbo.config.json`; generated `HOME_COPY.homeAnimation` carries them to the browser. The once-per-launch flag uses session storage. A General Settings switch (`HomeAnimationRow`) lets the user persist a disable preference in local storage and the canvas settles immediately.

## CPU measurement

Measured on Windows x64 with Node 26.15.0, the unpackaged rebuilt desktop app, a clean profile, blocked external proxy, a 1603 × 1020 window and Chromium CDP `Performance.enable`/`Performance.getMetrics`. `TaskDuration` is renderer main-thread task seconds for the whole page, not an isolated attribution to the canvas; the first observed intro sample can miss the earliest frames.

| Observation | Light | Dark |
|---|---:|---:|
| `TaskDuration` delta from first observed `intro` state until `static` | 0.3272 s | 0.5394 s |
| `TaskDuration` delta during the next 5 s of idle | 0.0488 s | 0.1048 s |
| Idle task time per second | 9.8 ms | 21.0 ms |

The static state was confirmed in both themes, and a reduced-motion run reported `static` after 150 ms. No per-process memory measurement was captured in this pass.

## Screenshots and limits

`docs/turbo/branding-check/home-bolt-{light,dark}-{start,mid,end}.png` are the intro captures, and `home-bolt-light-reduced.png` is the reduced-motion state. They were taken through the Electron CDP session from the rebuilt app. The current head was not rebuilt into an MSIX, and the old Store package has not been revalidated.
