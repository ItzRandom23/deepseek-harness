import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { migrateLegacyAccountCredentials } from './migrate-legacy-account-credentials.ts'

describe('legacy DeepSeek account credential migration', () => {
  let directory: string
  let filename: string

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'turbo-legacy-account-'))
    filename = join(directory, '.credentials.yaml')
  })
  afterEach(async () => { await rm(directory, { recursive: true, force: true }) })

  it('removes old account grants and tokens while preserving API keys, settings, and unrelated records', async () => {
    const old = [
      'version: 1',
      'refs:',
      '  DEEPSEEK_API_KEY: keep-this-api-key',
      '  UNRELATED_REF: keep-this-too',
      'records:',
      '  deepseek-account-platform/default:',
      '    kind: grant',
      '    payload:',
      '      version: 1',
      '      token: fixture-legacy-account-token',
      '      issuer: https://account.invalid',
      '  deepseek-account-platform/device:',
      '    kind: grant',
      '    payload: {id: synthetic-device}',
      '  other-plugin/default:',
      '    kind: api-key',
      '    key: keep-this-record',
      'theme: dark',
      '',
    ].join('\n')
    await writeFile(filename, old)
    const result = await migrateLegacyAccountCredentials(filename)
    expect(result).toEqual({ status: 'migrated', removed: 2 })
    expect(JSON.stringify(result)).not.toContain('fixture-legacy-account-token')
    const after = await readFile(filename, 'utf8')
    expect(after).not.toContain('deepseek-account-platform/')
    expect(after).not.toContain('fixture-legacy-account-token')
    expect(after).toContain('DEEPSEEK_API_KEY: keep-this-api-key')
    expect(after).toContain('other-plugin/default:')
    expect(after).toContain('keep-this-record')
    expect(after).toContain('theme: dark')
  })

  it('is idempotent after a successful upgrade', async () => {
    await writeFile(filename, 'version: 1\nrefs: {}\nrecords:\n  deepseek-account-platform/default:\n    kind: grant\n    payload: {}\n')
    expect(await migrateLegacyAccountCredentials(filename)).toEqual({ status: 'migrated', removed: 1 })
    const once = await readFile(filename, 'utf8')
    expect(await migrateLegacyAccountCredentials(filename)).toEqual({ status: 'clean', removed: 0 })
    expect(await readFile(filename, 'utf8')).toBe(once)
  })

  it('treats a missing file as an empty store', async () => {
    expect(await migrateLegacyAccountCredentials(join(directory, 'missing.yaml'))).toEqual({ status: 'missing', removed: 0 })
  })

  it('leaves corrupt account data untouched and reports it without exposing the body', async () => {
    const corrupt = 'version: 1\nrecords: [\n  deepseek-account-platform/default: { token: secret-body }\n'
    await writeFile(filename, corrupt)
    expect(await migrateLegacyAccountCredentials(filename)).toEqual({ status: 'corrupt', removed: 0 })
    expect(await readFile(filename, 'utf8')).toBe(corrupt)
  })
})
