import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'

const roots = [
  'assets/branding-source',
  'apps/desktop/resources',
  'apps/desktop/renderer/assets',
  'apps/web/public',
  'packages/client/ui-brand-official/src/client/assets',
  'packages/client/ui-chat/src/client/assets',
]
const oldWordmarkSignature = 'M213.743'
const oldWhaleSignature = 'M8.844 13.742'
const retiredWhaleHashes = new Set([
  '0fd990d118113d19af7af4480f2b55d610b103451a08be6f7bf5a146823f8bd3',
  '6ab7c778b7085b0248525bd5640933eee2891c836ba33129a1bd6bbae80eaf63',
])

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

  it('do not ship whale asset names, whale frame signatures, or known whale image hashes', () => {
    const all = roots.flatMap(files)
    expect(all.filter(file => /whale|breach-atlas|pixel-whale/iu.test(file))).toEqual([])
    expect(all.filter(file => file.endsWith('.svg')).filter((file) => {
      const svg = readFileSync(file, 'utf8')
      return svg.includes(oldWhaleSignature) || svg.includes('breach-atlas')
    })).toEqual([])
    const hashes = all.map(file => createHash('sha256').update(readFileSync(file)).digest('hex'))
    expect(hashes.filter(hash => retiredWhaleHashes.has(hash))).toEqual([])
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
