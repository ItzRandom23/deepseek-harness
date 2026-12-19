/** Regression guard for the shipped no-account/no-provider/no-default-telemetry product contract. */

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { parseEntryYaml } from '@deepseek-ai/cordis-plugin-include'
import { evaluate } from '@deepseek-ai/cordis-plugin-loader'

type Row = Record<string, unknown> & {
  id?: string
  name?: string
  disabled?: unknown
  config?: unknown
}

function rowsOf(value: unknown): Row[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (typeof item !== 'object' || item === null) return []
    const row = item as Row
    return [row, ...rowsOf(row.config)]
  })
}

function bundleRows(path: URL): Row[] {
  const parsed = parseEntryYaml(readFileSync(fileURLToPath(path), 'utf8'))
  if (!Array.isArray(parsed)) throw new TypeError(`${path.pathname} must parse to a patch list`)
  return parsed.flatMap((patch: unknown) => {
    const record = patch as { insert?: unknown }
    return rowsOf(record.insert)
  })
}

const baseRows = bundleRows(new URL('../cordis.patch.yml', import.meta.url))
const webRows = bundleRows(new URL('../../web-app/cordis.patch.yml', import.meta.url))
const byId = (rows: readonly Row[], id: string): Row => {
  const row = rows.find(candidate => candidate.id === id)
  if (row === undefined) throw new Error(`shipped bundle is missing row ${id}`)
  return row
}

describe('shipped product defaults', () => {
  it('leaves every DeepSeek account, auth, provider, route, and sign-in row disabled', () => {
    for (const id of [
      'deepseek-account', 'deepseek-auth', 'llm-deepseek', 'llm-deepseek-account',
      'web-search-deepseek', 'web-deepseek-api', 'command-feedback',
    ]) {
      expect(byId(baseRows, id).disabled, `${id} must remain opt-in`).toBe(true)
    }
    for (const id of [
      'ui-settings-account', 'ui-account-notifications', 'ui-message-feedback',
      'message-feedback', 'deepseek-chat-import',
    ]) {
      expect(byId(webRows, id).disabled, `${id} must remain opt-in`).toBe(true)
    }
    const ids = baseRows.map(row => row.id)
    expect(ids).toContain('deepseek-account-legacy-cleanup')
    expect(ids.indexOf('deepseek-account-legacy-cleanup')).toBeLessThan(ids.indexOf('llm-deepseek'))
  })

  it('ships no default provider, model, or DeepSeek endpoint', () => {
    const defaultModel = byId(baseRows, 'agent-default-model')
    expect(defaultModel.config).toBeUndefined()
    const shipped = JSON.stringify([baseRows, webRows])
    expect(shipped).not.toContain('api.deepseek.com')
    expect(shipped).not.toContain('DEEPSEEK_BASE_URL')
  })

  it('keeps telemetry, session-log upload, and product analytics disabled in the default environment', () => {
    const sessionLog = byId(baseRows, 'session-log-deepseek').config as { enabled?: unknown }
    expect(sessionLog.enabled).toBe(false)
    const telemetry = byId(baseRows, 'session-telemetry-otel').config as { mode?: { __jsExpr?: string } }
    const telemetryMode = telemetry.mode?.__jsExpr
    if (telemetryMode === undefined) throw new Error('telemetry mode must default through an expression')
    expect(evaluate({ process: { env: {} } }, telemetryMode)).toBe('DISABLED')

    const analytics = byId(webRows, 'product-analytics').config as { enabled?: unknown }
    expect(analytics.enabled).toBe(false)
    const desktopTelemetry = byId(webRows, 'desktop-product-telemetry')
    const expression = (desktopTelemetry.disabled as { __jsExpr?: string } | undefined)?.__jsExpr
    if (expression === undefined) throw new Error('desktop product telemetry must default disabled')
    expect(evaluate({
      ctx: { get: () => ({ name: 'desktop' }) },
      process: { env: {} },
    }, expression)).toBe(true)
  })

  it('copies the external feedback link from the single root configuration file', () => {
    const config = JSON.parse(readFileSync(new URL('../../../../turbo.config.json', import.meta.url), 'utf8')) as {
      feedbackFormUrl?: unknown
    }
    const generated = readFileSync(new URL('../../../client/ui-settings-general/src/client/product-config.generated.ts', import.meta.url), 'utf8')
    const escaped = String(config.feedbackFormUrl).replaceAll('\\', '\\\\').replaceAll("'", "\\'")
      .replaceAll('\n', '\\n').replaceAll('\r', '\\r')
    expect(generated).toContain(`export const feedbackFormUrlRaw = '${escaped}'`)
  })
})
