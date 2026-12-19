// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BOLT_ARTWORK, sampleBoltMask } from '../src/client/home-bolt/bolt-artwork.ts'
import { attachHomeBolt, type HomeBoltHandle } from '../src/client/home-bolt/renderer.ts'

const releases: (() => void)[] = []
afterEach(() => {
  for (const release of releases.splice(0)) release()
  document.body.replaceChildren()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function scene() {
  let now = 0
  let nextFrame = 1
  const frames = new Map<number, FrameRequestCallback>()
  const pixels = new Uint8ClampedArray(256 * 256 * 4)
  for (let y = 20; y < 230; y++) {
    for (let x = 20; x < 230; x++) {
      const offset = (y * 256 + x) * 4
      pixels[offset] = 80
      pixels[offset + 1] = 210
      pixels[offset + 2] = 30
      pixels[offset + 3] = 255
    }
  }
  const drawing = () => ({
    clearRect: vi.fn(), beginPath: vi.fn(), arc: vi.fn(), moveTo: vi.fn(), fill: vi.fn(), setTransform: vi.fn(),
    drawImage: vi.fn(), getImageData: vi.fn(() => ({ data: pixels, width: 256, height: 256, colorSpace: 'srgb' as const })),
    globalAlpha: 1, fillStyle: '',
  })
  const contexts: ReturnType<typeof drawing>[] = []
  const image = document.createElement('img')
  vi.stubGlobal('Image', function () { return image })
  const media = Object.assign(new EventTarget(), { matches: false })
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  vi.spyOn(performance, 'now').mockImplementation(() => now)
  vi.stubGlobal('devicePixelRatio', 1)
  vi.stubGlobal('matchMedia', () => media)
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    const id = nextFrame++
    frames.set(id, callback)
    return id
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => { frames.delete(id) })
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} })
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (this: HTMLCanvasElement) {
    const context = drawing()
    contexts.push(context)
    const partial: Partial<CanvasRenderingContext2D> = context
    return partial as CanvasRenderingContext2D
  })
  const canvas = document.createElement('canvas')
  Object.defineProperties(canvas, {
    clientWidth: { get: () => 1200 }, clientHeight: { get: () => 900 },
  })
  document.body.append(canvas)
  const handle: HomeBoltHandle = attachHomeBolt(canvas, BOLT_ARTWORK, 'data:image/svg+xml,fixture')
  releases.push(handle.dispose)
  return {
    canvas, contexts, image, media, hidden, frames, handle,
    load: () => image.dispatchEvent(new Event('load')),
    step: (time: number) => {
      now = time
      const pending = [...frames.values()]
      frames.clear()
      for (const callback of pending) callback(time)
    },
  }
}

describe('Turbo Agent home bolt', () => {
  it('samples only bright pixels from the logo raster into dots', () => {
    const pixels = new Uint8ClampedArray(4 * 4 * 4)
    pixels[1 * 4 * 4 + 1 * 4] = 200
    pixels[1 * 4 * 4 + 1 * 4 + 1] = 220
    pixels[1 * 4 * 4 + 1 * 4 + 2] = 80
    pixels[1 * 4 * 4 + 1 * 4 + 3] = 255
    const mask = sampleBoltMask(pixels, 4, 4, 4)
    expect(mask.filter(Boolean)).toHaveLength(1)
    expect(mask[1 * 4 + 1]).toBe(1)
  })

  it('honors reduced motion with a static mark and never schedules an animation frame', () => {
    const s = scene()
    s.media.matches = true
    s.handle.play()
    s.load()
    expect(s.frames.size).toBe(0)
    expect(s.canvas.dataset.homeBoltState).toBe('static')
    expect(s.contexts[0]!.fill).toHaveBeenCalled()
  })

  it('pauses on a hidden window, resumes after visibility returns, and stops after the intro', () => {
    const s = scene()
    s.handle.play()
    s.load()
    expect(s.frames.size).toBe(1)
    s.step(16)
    s.hidden.mockReturnValue(true)
    document.dispatchEvent(new Event('visibilitychange'))
    expect(s.frames.size).toBe(0)
    const pausedDraws = s.contexts[0]!.fill.mock.calls.length
    s.step(1000)
    expect(s.contexts[0]!.fill).toHaveBeenCalledTimes(pausedDraws)
    s.hidden.mockReturnValue(false)
    document.dispatchEvent(new Event('visibilitychange'))
    expect(s.frames.size).toBe(1)
    s.step(5000)
    expect(s.canvas.dataset.homeBoltState).toBe('static')
    expect(s.frames.size).toBe(0)
    const completedDraws = s.contexts[0]!.fill.mock.calls.length
    s.step(9000)
    expect(s.contexts[0]!.fill).toHaveBeenCalledTimes(completedDraws)
  })

  it('caps painting near 30 fps during the intro', () => {
    const s = scene()
    s.handle.play()
    s.load()
    for (const time of [16, 32, 48, 64, 80, 96, 112]) s.step(time)
    expect(s.contexts[0]!.clearRect.mock.calls.length).toBeLessThanOrEqual(4)
  })

  it('settles without intro when the user or configuration disables it', () => {
    const s = scene()
    s.handle.settle()
    s.load()
    expect(s.frames.size).toBe(0)
    expect(s.canvas.dataset.homeBoltState).toBe('static')
  })
})
