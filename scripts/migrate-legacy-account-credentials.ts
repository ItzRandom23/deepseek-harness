/** Remove retired DeepSeek account records from a credentials file without touching other data. */

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { isMap, parseDocument } from 'yaml'
import { withFileLock, writeFileAtomic } from '@turbo-agent/turbo-atomic-write'
import { resolveDshHome } from '@turbo-agent/turbo-home-paths'

const RETIRED_SCOPE = 'deepseek-account-platform'
const RETIRED_PREFIX = `${RETIRED_SCOPE}/`
const LOCK_WAIT_MS = 30_000

/** Result of one migration pass; it never contains stored values. */
export interface LegacyAccountMigrationResult {
  readonly status: 'missing' | 'clean' | 'migrated' | 'corrupt'
  readonly removed: number
}

function missing(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT'
}

/**
 * Delete records in the retired DeepSeek account scope from one credentials document.
 * API keys, unrelated credential records, and every top-level setting or unknown key remain.
 * Missing files are a clean no-op; malformed YAML is reported without being rewritten.
 * @param filename - credentials YAML file to inspect and, when needed, atomically rewrite.
 * @returns the status and count only; credential values never enter the result or logs.
 */
export async function migrateLegacyAccountCredentials(filename: string): Promise<LegacyAccountMigrationResult> {
  try {
    await readFile(filename, 'utf8')
  } catch (error: unknown) {
    if (missing(error)) return { status: 'missing', removed: 0 }
    throw error
  }
  return withFileLock(filename, async () => {
    let text: string
    try {
      text = await readFile(filename, 'utf8')
    } catch (error: unknown) {
      if (missing(error)) return { status: 'missing', removed: 0 }
      throw error
    }
    let document
    try {
      document = parseDocument(text, { prettyErrors: true, uniqueKeys: true })
    } catch {
      return { status: 'corrupt', removed: 0 }
    }
    if (document.errors.length > 0) return { status: 'corrupt', removed: 0 }
    const records = document.get('records')
    if (records === undefined) return { status: 'clean', removed: 0 }
    if (!isMap(records)) return { status: 'corrupt', removed: 0 }
    const retired = records.items
      .map(item => String(item.key))
      .filter(key => key.startsWith(RETIRED_PREFIX))
    for (const key of retired) records.delete(key)
    if (retired.length === 0) return { status: 'clean', removed: 0 }
    await writeFileAtomic(filename, document.toString(), { mode: 0o600, dirMode: 0o700 })
    return { status: 'migrated', removed: retired.length }
  }, { waitMs: LOCK_WAIT_MS })
}

async function main(): Promise<void> {
  const filename = join(resolveDshHome(), '.credentials.yaml')
  let result: LegacyAccountMigrationResult
  try {
    result = await migrateLegacyAccountCredentials(filename)
  } catch (error: unknown) {
    console.error(`legacy-account-migration: could not read or rewrite ${filename}: ${error instanceof Error ? error.name : 'unknown error'}`)
    process.exitCode = 1
    return
  }
  if (result.status === 'corrupt') {
    console.error(`legacy-account-migration: leaving malformed credentials document unchanged: ${filename}`)
  } else if (result.status === 'migrated') {
    console.log(`legacy-account-migration: removed ${String(result.removed)} retired DeepSeek account record(s)`)
  } else {
    console.log(`legacy-account-migration: ${result.status}; no account records were removed`)
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
