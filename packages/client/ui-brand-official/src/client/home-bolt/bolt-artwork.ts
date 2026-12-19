/** Art direction and logo-mask sampling for the Turbo Agent home bolt. */

/** Dots and timing for the one-shot home-screen streak. */
export interface BoltArtwork {
  /** Number of dot columns and rows sampling the square mark. */
  readonly grid: number
  /** Intro length before the mark settles to its faint rest. */
  readonly durationMs: number
  /** Upper bound for intro paints per second. */
  readonly frameRate: number
  /** Peak alpha while the mark crosses the home. */
  readonly activeOpacity: number
  /** Alpha of the permanently resting mark. */
  readonly staticOpacity: number
  /** Number of trailing dot copies behind the moving mark. */
  readonly trailSteps: number
  /** Trailing-copy spacing as a fraction of the mark's rendered width. */
  readonly trailGap: number
}

/** Shared sizing and pacing: small enough for a 24px mark, large enough for the home background. */
export const BOLT_ARTWORK: BoltArtwork = {
  grid: 96,
  durationMs: 1500,
  frameRate: 30,
  activeOpacity: 0.17,
  staticOpacity: 0.055,
  trailSteps: 3,
  trailGap: 0.085,
}

/**
 * Sample the bright bolt from the Turbo Agent logo raster into a square dot-mask grid. The dark tile and transparent
 * surroundings contribute no dots; bright green contours contribute one dot. No DeepSeek whale pixels are read.
 * @param pixels - RGBA raster of the Turbo Agent logo.
 * @param width - raster width in pixels.
 * @param height - raster height in pixels.
 * @param grid - number of columns and rows in the mask.
 * @returns row-major mask cells, 1 where a dot is drawn.
 */
export function sampleBoltMask(pixels: Uint8ClampedArray, width: number, height: number, grid: number): Uint8Array {
  const mask = new Uint8Array(grid * grid)
  for (let row = 0; row < grid; row++) {
    for (let column = 0; column < grid; column++) {
      const x = Math.min(width - 1, Math.floor((column + 0.5) * width / grid))
      const y = Math.min(height - 1, Math.floor((row + 0.5) * height / grid))
      const offset = (y * width + x) * 4
      const brightness = Math.max(pixels[offset] ?? 0, pixels[offset + 1] ?? 0, pixels[offset + 2] ?? 0) / 255
      const alpha = (pixels[offset + 3] ?? 0) / 255
      if (brightness * alpha >= 0.25) mask[row * grid + column] = 1
    }
  }
  return mask
}
