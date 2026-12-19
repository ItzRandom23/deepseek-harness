import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const roots = [
  'assets/branding-source',
  'apps/desktop/renderer/assets',
  'apps/web/public',
  'packages/client/ui-brand-official/src/client/assets',
]
const oldWordmarkSignature = 'M213.743'

function files(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? files(path) : [path]
  })
}

describe('shipped brand assets', () => {
  it('do not contain the retired DeepSeek wordmark signature', () => {
    const hits = roots.flatMap(files).filter(file => file.endsWith('.svg'))
      .filter(file => readFileSync(file, 'utf8').includes(oldWordmarkSignature))
    expect(hits).toEqual([])
  })

  it('ships font-independent Turbo Agent wordmarks without a Harness badge', () => {
    for (const file of ['turbo-agent-wordmark-on-light.svg', 'turbo-agent-wordmark-on-dark.svg',
      'turbo-agent-wordmark-mono.svg', 'turbo-agent-wordmark-adaptive.svg']) {
      const svg = readFileSync(join('assets/branding-source', file), 'utf8')
      expect(svg).toContain('id="turbo-agent-mark"')
      expect(svg).toContain('id="turbo-agent-wordmark"')
      expect(svg).not.toContain('<text')
      expect(svg).not.toContain('HARNESS')
      expect(svg).not.toContain('deepseek')
    }
  })
})
