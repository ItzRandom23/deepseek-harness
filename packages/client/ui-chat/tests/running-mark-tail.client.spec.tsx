// @vitest-environment jsdom

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { RunningMarkTail } from '../src/client/chat/RunningMarkTail.tsx'

afterEach(cleanup)

describe('RunningMarkTail', () => {
  it('renders the decorative Turbo mark mask seat and a static SVG fallback without inline styles', () => {
    const view = render(<RunningMarkTail />)
    const icon = view.container.firstElementChild!
    expect(icon.tagName).toBe('SPAN')
    expect(icon.getAttribute('aria-hidden')).toBe('true')
    expect(icon.children).toHaveLength(2)
    expect(icon.firstElementChild?.tagName).toBe('SPAN')
    expect(icon.firstElementChild?.childElementCount).toBe(0)
    const svg = icon.querySelector('svg')!
    expect(icon.lastElementChild).toBe(svg)
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24')
    expect(svg.querySelectorAll('path')).toHaveLength(1)
    expect(svg.querySelector('path')?.getAttribute('d')).toMatch(/^M/)
    expect(svg.querySelector('path')?.getAttribute('fill')).toBe('currentColor')
    expect(view.container.querySelector('animate')).toBeNull()
    expect(view.container.querySelector('[style]')).toBeNull()
  })

  it('uses the Turbo Agent mono mark rather than a whale frame atlas', () => {
    const svg = readFileSync(resolve(import.meta.dirname, '../src/client/assets/running-mark.svg'), 'utf8')
    expect(svg).toContain('<svg')
    expect(svg).not.toContain('whale')
    expect(svg).not.toContain('data:image')
  })
})
