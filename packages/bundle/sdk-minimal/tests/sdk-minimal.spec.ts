/** The standalone SDK-minimal bundle's complete declared Cordis tree. */

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { parseEntryYaml } from '@deepseek-ai/cordis-plugin-include'

function packageName(specifier: string): string {
  return specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0]!
}

describe('dsh-sdk-minimal bundle', () => {
  it('declares one standalone allowlisted tree with every row dependency', () => {
    const root = fileURLToPath(new URL('..', import.meta.url))
    const manifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>
      dsh?: { bundle?: { patch?: string } }
    }
    expect(manifest.dsh?.bundle?.patch).toBe('./cordis.patch.yml')
    const patches = parseEntryYaml(readFileSync(resolve(root, manifest.dsh!.bundle!.patch!), 'utf8')) as Array<{ insert?: Array<{ id?: string; inject?: string[]; name?: string; config?: Record<string, unknown>; disabled?: unknown }> }>
    expect(patches).toHaveLength(1)
    const rows = patches[0]?.insert ?? []
    expect(rows.map(row => [row.id, row.name])).toEqual([
      ['sdk-app-startup', '@turbo-agent/turbo-sdk-app'],
      ['sdk-jsonrpc-server', '@turbo-agent/turbo-sdk-jsonrpc-server'],
      ['deepseek-llm-api-extensions', '@turbo-agent/turbo-deepseek-llm-api-extensions'],
      ['session-log-deepseek', '@turbo-agent/turbo-session-log-deepseek'],
      ['plugin-package-inventory-deepseek', '@turbo-agent/turbo-plugin-package-inventory-deepseek'],
      ['deepseek-auth', '@turbo-agent/turbo-deepseek-auth'],
      ['llm-deepseek', '@turbo-agent/turbo-llm-deepseek-api-key'],
      ['sandbox', '@turbo-agent/turbo-sandbox-local'],
      ['filesystem', '@turbo-agent/turbo-fs-local'],
      ['attachment-local', '@turbo-agent/turbo-attachment-local'],
      ['tool-fs', '@turbo-agent/turbo-tool-fs'],
      ['working-directory', '@turbo-agent/turbo-working-directory'],
      ['working-directory-context', '@turbo-agent/turbo-working-directory-context'],
      ['session-projection', '@turbo-agent/turbo-session-projection'],
      ['token-meter', '@turbo-agent/turbo-token-meter'],
      ['compaction-basic', '@turbo-agent/turbo-compaction-basic'],
      ['image-offload', '@turbo-agent/turbo-compaction-image-offload'],
      ['sandbox-policy', '@turbo-agent/turbo-sandbox-policy'],
      ['subprocess', '@turbo-agent/turbo-subprocess-local'],
      ['pty', '@turbo-agent/turbo-terminal'],
      ['terminal-bash', '@turbo-agent/turbo-terminal-bash'],
      ['terminal-pwsh', '@turbo-agent/turbo-terminal-bash'],
      ['timer', '@deepseek-ai/cordis-plugin-timer'],
      ['llm', '@turbo-agent/turbo-llm'],
      ['session', '@turbo-agent/turbo-session-store'],
      ['session-title', '@turbo-agent/turbo-session-title'],
      ['system-prompt', '@turbo-agent/turbo-system-prompt'],
      ['tools', '@turbo-agent/turbo-tools'],
      ['tool-registry-native', '@turbo-agent/turbo-tool-registry-native'],
      ['mcp-resources', '@turbo-agent/turbo-mcp-resources'],
      ['agent', '@turbo-agent/turbo-agent'],
      ['llm-retry', '@turbo-agent/turbo-llm-retry'],
      ['jobs', '@turbo-agent/turbo-jobs-local'],
      ['agent-loop', '@turbo-agent/turbo-agent-loop'],
      ['persistent-bash', '@turbo-agent/turbo-tool-bash-persistent'],
      ['persistent-pwsh', '@turbo-agent/turbo-tool-pwsh-persistent'],
      ['sessions', '@turbo-agent/turbo-session-persistence-jsonl'],
      ['session-data-persisted', '@turbo-agent/turbo-session-data-persisted'],
      ['session-checkpoint-policy', '@turbo-agent/turbo-session-checkpoint-policy'],
    ])
    expect(rows.find(row => row.id === 'sdk-app-startup')?.config).toEqual({ profile: 'sdk-minimal' })
    expect(rows.find(row => row.id === 'sdk-jsonrpc-server')).toMatchObject({
      inject: ['sdkAppStartup', 'loader'],
      config: { maxTokensAsSuccess: false },
    })
    expect(rows.find(row => row.id === 'llm-deepseek')?.config).toEqual({
      apiKeyEnv: 'DEEPSEEK_API_KEY',
      defaultContextWindow: { __jsExpr: 'Number(process.env.DSH_CONTEXT_WINDOW ?? 1000000)' },
      streamIdleTimeoutMs: 172800000,
    })
    expect(rows.find(row => row.id === 'system-prompt')?.config).toEqual({
      includeHarnessIdentity: false,
      includeRuntimeContext: false,
      personaPrefix: { __jsExpr: "process.env.DSH_SYSTEM_PROMPT ?? 'You are a helpful software engineer assistant.'" },
    })
    expect(rows.find(row => row.id === 'agent-loop')?.config).toBeUndefined()
    expect(rows.find(row => row.id === 'tool-fs')?.config).toEqual({ read: false, readImage: true, write: false, edit: false })
    expect(rows.find(row => row.id === 'compaction-basic')?.config).toBeUndefined()
    expect(rows.find(row => row.id === 'terminal-bash')).toMatchObject({
      disabled: { __jsExpr: "process.platform === 'win32'" },
    })
    expect(rows.find(row => row.id === 'terminal-pwsh')).toMatchObject({
      disabled: { __jsExpr: "process.platform !== 'win32'" },
      config: { shellDialect: 'pwsh', timeoutMs: 300000 },
    })
    expect(Object.keys(manifest.dependencies ?? {}).sort()).toEqual(
      [...new Set(rows.map(row => row.name).filter((name): name is string => name !== undefined).map(packageName))].sort(),
    )
  })
})
