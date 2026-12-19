/** Canvas renderer for the one-shot Turbo Agent bolt streak and its quiet resting mark. */
import type { BoltArtwork } from './bolt-artwork.ts'
import { sampleBoltMask } from './bolt-artwork.ts'

/** Control of one home-bolt canvas. */
export interface HomeBoltHandle {
  /** Play the intro once; reduced motion or an unavailable canvas leaves the static mark. */
  play: () => void
  /** Show only the faint resting mark, without playing the intro. */
  settle: () => void
  /** Recompute layout and repaint for a theme or size change. */
  redraw: () => void
  /** Release frame work, decoded pixels, image callbacks, and observers. */
  dispose: () => void
}

const NO_BOLT: HomeBoltHandle = { play: () => {}, settle: () => {}, redraw: () => {}, dispose: () => {} }
const SAMPLE = 256

/**
 * Bind a home-bolt canvas. Geometry is computed from the canvas box; the source image is decoded locally once.
 * @param canvas - presentation-owned canvas, coloured by its computed CSS color.
 * @param options - grid, timing, frame-rate cap, and opacity from the checked-in bolt artwork.
 * @param iconUrl - packaged local Turbo Agent SVG URL to rasterize into the dot mask.
 * @returns the trigger, redraw, and teardown handle.
 */
export function attachHomeBolt(canvas: HTMLCanvasElement, options: BoltArtwork, iconUrl: string): HomeBoltHandle {
  const ctx = canvas.getContext('2d')
  if (ctx === null) return NO_BOLT
  const context = ctx
  const media = window.matchMedia('(prefers-reduced-motion: reduce)')
  let mask: Uint8Array | undefined
  let loading = false
  let disposed = false
  let failed = false
  let requested: 'none' | 'intro' | 'static' = 'none'
  let mode: 'idle' | 'intro' | 'static' = 'idle'
  let width = 0
  let height = 0
  let scene = 0
  let left = 0
  let top = 0
  let frame = 0
  let layoutFrame = 0
  let startedAt: number | undefined
  let elapsed = 0
  let lastPaint = -Infinity
  let progress = 0
  let image: HTMLImageElement | undefined

  const canAnimate = (): boolean =>
    !disposed && !failed && !document.hidden && width > 0 && height > 0 && !media.matches

  function paintMask(x: number, y: number, alpha: number, stretch = 1): void {
    if (mask === undefined || alpha <= 0) return
    const cell = scene / options.grid
    const radius = Math.max(0.55, cell * 0.28)
    context.fillStyle = getComputedStyle(canvas).color
    context.globalAlpha = alpha
    context.beginPath()
    for (let row = 0; row < options.grid; row++) {
      for (let column = 0; column < options.grid; column++) {
        if (mask[row * options.grid + column] !== 1) continue
        const cx = x + column * cell * stretch + cell * stretch / 2
        const cy = y + row * cell + cell / 2
        context.moveTo(cx + radius, cy)
        context.arc(cx, cy, radius, 0, Math.PI * 2)
      }
    }
    context.fill()
    context.globalAlpha = 1
  }

  function drawStatic(): void {
    if (mask === undefined || width === 0 || height === 0) return
    context.clearRect(0, 0, width, height)
    paintMask(left, top, options.staticOpacity)
    mode = 'static'
    progress = 1
    startedAt = undefined
    canvas.dataset.homeBoltState = 'static'
  }

  function drawIntro(value: number): void {
    if (mask === undefined) return
    context.clearRect(0, 0, width, height)
    progress = value
    const eased = 1 - (1 - value) ** 3
    const start = width + scene * 0.08
    const x = start + (left - start) * eased
    const fade = Math.min(1, value * 14, (1 - value) * 9)
    for (let step = options.trailSteps; step >= 1; step--) {
      paintMask(x + scene * options.trailGap * step, top,
        options.activeOpacity * fade * (1 - step / (options.trailSteps + 1)), 1 + step * 0.045)
    }
    paintMask(x, top, options.activeOpacity * fade)
  }

  function stopFrame(): void {
    cancelAnimationFrame(frame)
    frame = 0
  }

  function pause(): void {
    if (startedAt !== undefined) elapsed = Math.min(options.durationMs, performance.now() - startedAt)
    startedAt = undefined
    stopFrame()
  }

  function resume(): void {
    if (disposed || mode !== 'intro' || startedAt !== undefined || !canAnimate()) return
    if (elapsed === 0) drawIntro(0)
    startedAt = performance.now() - elapsed
    frame = requestAnimationFrame(tick)
  }

  function finish(): void {
    stopFrame()
    drawStatic()
  }

  function tick(now: number): void {
    frame = 0
    if (mode !== 'intro') return
    if (!canAnimate()) {
      pause()
      return
    }
    elapsed = now - (startedAt ?? now)
    if (elapsed - lastPaint >= 1000 / options.frameRate - 0.5) {
      lastPaint = elapsed
      drawIntro(Math.min(1, elapsed / options.durationMs))
    }
    if (elapsed >= options.durationMs) {
      finish()
      return
    }
    frame = requestAnimationFrame(tick)
  }

  function resize(): void {
    if (disposed) return
    width = canvas.clientWidth
    height = canvas.clientHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    context.setTransform(dpr, 0, 0, dpr, 0, 0)
    scene = Math.min(Math.max(width * 0.48, 320), Math.min(height * 0.78, 640))
    left = (width - scene) / 2
    top = height * 0.4 - scene / 2
    if (width === 0 || height === 0) {
      pause()
      return
    }
    if (mode === 'intro') drawIntro(progress)
    else if (mode === 'static') drawStatic()
    else if (mask !== undefined && requested !== 'none') {
      if (requested === 'intro' && !media.matches) {
        mode = 'intro'
        resume()
      } else drawStatic()
    }
  }

  function scheduleResize(): void {
    if (disposed || layoutFrame !== 0) return
    layoutFrame = requestAnimationFrame(() => {
      layoutFrame = 0
      resize()
    })
  }

  function fail(error: unknown): void {
    if (disposed) return
    failed = true
    stopFrame()
    canvas.dataset.homeBoltState = 'unavailable'
    console.warn('Home bolt animation is unavailable; home remains usable.', error)
  }

  function afterLoad(): void {
    if (disposed) return
    if (requested === 'intro') {
      if (media.matches || width === 0 || height === 0) drawStatic()
      else {
        mode = 'intro'
        canvas.dataset.homeBoltState = 'intro'
        resume()
      }
    } else drawStatic()
  }

  function load(): void {
    if (mask !== undefined || loading || disposed) return
    loading = true
    image = new Image()
    image.onload = () => {
      if (disposed) return
      const source = document.createElement('canvas')
      source.width = SAMPLE
      source.height = SAMPLE
      try {
        const reader = source.getContext('2d', { willReadFrequently: true })
        if (reader === null) throw new Error('Home bolt mask Canvas context is unavailable')
        reader.drawImage(image as HTMLImageElement, 0, 0, SAMPLE, SAMPLE)
        mask = sampleBoltMask(reader.getImageData(0, 0, SAMPLE, SAMPLE).data, SAMPLE, SAMPLE, options.grid)
      } catch (error) {
        fail(error)
        return
      } finally {
        source.width = source.height = 0
        image?.removeAttribute('src')
      }
      afterLoad()
    }
    image.onerror = () => { fail(new Error('Home bolt mark could not be decoded')) }
    image.src = iconUrl
  }

  function redraw(): void { scheduleResize() }

  function play(): void {
    if (disposed || failed || mode !== 'idle') return
    requested = 'intro'
    if (media.matches) requested = 'static'
    load()
    if (mask !== undefined) afterLoad()
  }

  function settle(): void {
    if (disposed || failed) return
    requested = 'static'
    load()
    if (mask !== undefined) drawStatic()
  }

  const sizeObserver = new ResizeObserver(scheduleResize)
  sizeObserver.observe(canvas)
  const onVisibility = (): void => { if (document.hidden) pause(); else resume() }
  const onMedia = (): void => {
    if (!media.matches) return
    if (mode === 'intro') {
      stopFrame()
      drawStatic()
    }
  }
  document.addEventListener('visibilitychange', onVisibility)
  media.addEventListener('change', onMedia)
  resize()

  return {
    play,
    settle,
    redraw,
    dispose: () => {
      disposed = true
      stopFrame()
      cancelAnimationFrame(layoutFrame)
      layoutFrame = 0
      if (image !== undefined) {
        image.onload = image.onerror = null
        image.removeAttribute('src')
      }
      mask = undefined
      sizeObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      media.removeEventListener('change', onMedia)
    },
  }
}
