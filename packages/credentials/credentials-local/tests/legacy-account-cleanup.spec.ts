import { afterEach, describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { credentialKey, credentialRef } from '@turbo-agent/turbo-credentials'
import { LocalCredentialProvider } from '../src/index.ts'
import * as legacyCleanup from '../../../account/deepseek-account/src/legacy-cleanup.ts'

const temporaryDirectories: string[] = []
afterEach(async () => {
  while (temporaryDirectories.length > 0) await rm(temporaryDirectories.pop()!, { recursive: true, force: true })
})

describe('startup legacy DeepSeek account cleanup', () => {
  it('removes account grants through the credential seam and preserves unrelated credentials', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'turbo-legacy-cleanup-'))
    temporaryDirectories.push(directory)
    const filename = join(directory, '.credentials.yaml')
    const ctx = new Context()
    await ctx.plugin(LocalCredentialProvider, { path: filename, watch: false })
    const account = credentialKey('deepseek-account-platform', 'default')
    const device = credentialKey('deepseek-account-platform', 'device')
    const unrelated = credentialKey('other-plugin', 'default')
    await ctx.credentials.modifyRecord(account, () => Promise.resolve({
      kind: 'grant', payload: { version: 1, token: 'synthetic-old-account-token', issuer: 'https://example.invalid' },
    }))
    await ctx.credentials.modifyRecord(device, () => Promise.resolve({
      kind: 'grant', payload: { id: 'synthetic-old-device' },
    }))
    await ctx.credentials.modifyRecord(unrelated, () => Promise.resolve({ kind: 'api-key', key: 'keep-this-key' }))
    await ctx.credentials.set(credentialRef('DEEPSEEK_API_KEY'), 'keep-this-api-key')

    await ctx.plugin(legacyCleanup)
    const remaining = (await ctx.credentials.listRecords()).map(entry => entry.key)
    expect(remaining).toContain(unrelated)
    expect(remaining).not.toContain(account)
    expect(remaining).not.toContain(device)
    expect(await ctx.credentials.resolve(credentialRef('DEEPSEEK_API_KEY'))).toMatchObject({ value: 'keep-this-api-key' })
    const persisted = await readFile(filename, 'utf8')
    expect(persisted).not.toContain('synthetic-old-account-token')
    expect(persisted).not.toContain('synthetic-old-device')
    expect(persisted).toContain('keep-this-key')
  })

  it('is safe to load again when no legacy account records remain', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'turbo-legacy-cleanup-empty-'))
    temporaryDirectories.push(directory)
    const ctx = new Context()
    await ctx.plugin(LocalCredentialProvider, { path: join(directory, '.credentials.yaml'), watch: false })
    const first = await ctx.plugin(legacyCleanup)
    expect(await ctx.credentials.listRecords()).toEqual([])
    await first.dispose()
    await ctx.plugin(legacyCleanup)
    expect(await ctx.credentials.listRecords()).toEqual([])
  })
})
