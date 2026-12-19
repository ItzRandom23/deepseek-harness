/** The optional Developer Tools bundle enables both inspectors, including fetch capture. */

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { parseEntryYaml } from '@deepseek-ai/cordis-plugin-include'

describe('Inspector profile bundle', () => {
  it('publishes one layer containing both inspectors and the Statistics view', () => {
    const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
      publishConfig: { access: string }
      dsh: { bundle: { patch: string } }
      dependencies: Record<string, string>
    }
    expect(manifest.publishConfig.access).toBe('public')
    expect(manifest.dsh.bundle.patch).toBe('./cordis.patch.yml')
    expect(manifest.dependencies).toEqual({
      '@turbo-agent/turbo-experimental-client-ui-stats': 'workspace:*',
      '@turbo-agent/turbo-experimental-inspector': 'workspace:*',
      '@turbo-agent/turbo-client-ui-slot-inspector': 'workspace:*',
      '@turbo-agent/turbo-experimental-session-inspector': 'workspace:*',
    })
    expect(parseEntryYaml(readFileSync(new URL(`../${manifest.dsh.bundle.patch}`, import.meta.url), 'utf8'))).toEqual([{ insert: [
      {
        id: 'experimental-inspector', name: '@turbo-agent/turbo-experimental-inspector',
        disabled: false, config: { captureFetch: true },
      },
      { id: 'session-inspector', name: '@turbo-agent/turbo-experimental-session-inspector' },
      { id: 'client-ui-stats', name: '@turbo-agent/turbo-experimental-client-ui-stats' },
      { id: 'slot-inspector', name: '@turbo-agent/turbo-client-ui-slot-inspector' },
    ] }])
  })
})
