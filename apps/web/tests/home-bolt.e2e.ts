/** Keyless real-profile checks for the closed-profile Turbo Agent home decoration. */
import { mkdir, mkdtemp } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, type Browser, type Page } from 'playwright'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { launchWebScaffold, watchConsole, type WebScaffold } from './scaffold.ts'
import { ZH_BROWSER_LOCALE } from './support.ts'

const artifacts = fileURLToPath(new URL('../../../.artifacts/home-bolt/', import.meta.url))

describe('official home bolt in the default web profile', () => {
  let scaffold: WebScaffold
  let browser: Browser
  let page: Page
  let consoleState: ReturnType<typeof watchConsole>
  let captureDir: string

  beforeAll(async () => {
    await mkdir(artifacts, { recursive: true })
    captureDir = await mkdtemp(join(artifacts, 'run-'))
    scaffold = await launchWebScaffold({ firstUse: true })
    browser = await chromium.launch()
    page = await browser.newPage({ viewport: { width: 1440, height: 960 }, locale: ZH_BROWSER_LOCALE })
    consoleState = watchConsole(page)
    await page.goto(scaffold.authenticatedUrl)
    await page.locator('[data-home-bolt]').waitFor()
  }, 120_000)

  afterAll(async () => {
    try {
      await browser?.close()
    } finally {
      await scaffold?.close()
    }
  })

  it('paints a noninteractive bolt behind the home, settles to a static mark, and removes the whale surface', async () => {
    const canvas = page.locator('[data-home-bolt]')
    expect(await page.locator('[data-home-whale]').count()).toBe(0)
    expect(await canvas.count()).toBe(1)
    expect(await canvas.getAttribute('aria-hidden')).toBe('true')
    expect(await canvas.evaluate(node => getComputedStyle(node).pointerEvents)).toBe('none')
    expect(await canvas.evaluate(node => getComputedStyle(node).zIndex)).toBe('-1')
    await page.screenshot({ path: join(captureDir, 'home.png') })
    await expect.poll(() => canvas.getAttribute('data-home-bolt-state')).toBe('static')
    await page.waitForTimeout(150)
    const still = await canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL())
    await page.waitForTimeout(150)
    expect(await canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL())).toBe(still)
    expect(consoleState.pageErrors).toEqual([])
    expect(consoleState.warnings).toEqual([])
  })

  it('uses the static mark only when reduced motion is requested', async () => {
    const reduced = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'reduce' })
    try {
      await reduced.goto(scaffold.authenticatedUrl)
      const canvas = reduced.locator('[data-home-bolt]')
      await canvas.waitFor()
      await expect.poll(() => canvas.getAttribute('data-home-bolt-state')).toBe('static')
      const a = await canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL())
      await reduced.waitForTimeout(200)
      expect(await canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL())).toBe(a)
    } finally {
      await reduced.close()
    }
  })

  it('paints between the Conversation background and the home content', async () => {
    const order = await page.locator('[data-home-bolt]').evaluate((node) => {
      const stacking = (element: Element): boolean => {
        const style = getComputedStyle(element)
        return style.isolation === 'isolate' || (style.zIndex !== 'auto' && style.position !== 'static')
          || style.transform !== 'none' || style.opacity !== '1' || style.filter !== 'none'
      }
      let context: Element | null = node.parentElement
      while (context !== null && context !== document.documentElement && !stacking(context)) context = context.parentElement
      if (context === null || context === document.documentElement) return { found: false }
      return {
        found: true,
        canvasZIndex: getComputedStyle(node).zIndex,
        conversationPhase: context.getAttribute('data-phase'),
        isolation: getComputedStyle(context).isolation,
      }
    })
    expect(order).toEqual({ found: true, canvasZIndex: '-1', conversationPhase: 'hero', isolation: 'isolate' })
  })
})
