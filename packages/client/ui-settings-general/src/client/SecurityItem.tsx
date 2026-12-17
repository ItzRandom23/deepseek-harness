/** Security & privacy facts and the redacted diagnostics export for General Settings. */
import { useCallback } from 'react'
import type { ConnectionState } from '@turbo-agent/turbo-client-connection/client'
import type { SettingsDescribeFace } from '@turbo-agent/turbo-client-ui-settings/client'
import type { InjectFace, PropsLocale, PropsRuntime } from '@turbo-agent/turbo-client-ui-slots/client'
import css from './SecurityItem.module.css'
import type { en } from './locales.ts'

/** Settings namespace carrying the Session-log upload toggle. */
const SESSION_LOG_NAMESPACE = 'session-log-deepseek'

/** Injected business face of the security facts row. */
export interface SecurityItemInjected {
  /** Live connection lifecycle and the shared settings mirror. */
  hooks: {
    connection: { getSnapshot(): ConnectionState | undefined; subscribe(listener: () => void): () => void }
    documents: SettingsDescribeFace
  }
  /** Whether the Host serves this browser from a loopback bind. */
  isLoopback: boolean
}

/** Whitelisted facts one diagnostics export carries; never values or secrets. */
export interface SecurityDiagnosticsInput {
  /** Connection lifecycle at export time. */
  connection: ConnectionState | undefined
  /** Whether the Host bind is loopback-only. */
  isLoopback: boolean
  /** Session-log upload toggle when its namespace reported one. */
  sessionLogEnabled: boolean | undefined
  /** Whether the settings provider accepts writes. */
  writable: boolean
  /** Settings namespaces by identity and revision only. */
  namespaces: readonly { ns: string; revision: number }[]
  /** Browser user agent of the exporting client. */
  userAgent: string
  /** Active UI language tag of the exporting client. */
  language: string
}

/**
 * Render the redacted diagnostics report as JSON text.
 * @param input - whitelisted facts assembled by the caller.
 * @returns pretty-printed JSON safe to share for support.
 */
export function buildSecurityDiagnostics(input: SecurityDiagnosticsInput): string {
  return JSON.stringify({
    generatedAt: new Date().toISOString(),
    connection: { state: input.connection ?? 'unknown', loopbackOnly: input.isLoopback },
    sessionLogUpload: sessionLogUploadState(input.sessionLogEnabled),
    settingsWritable: input.writable,
    settingsNamespaces: input.namespaces,
    client: { userAgent: input.userAgent, language: input.language },
  }, null, 2)
}

function sessionLogUploadState(enabled: boolean | undefined): 'not-configured' | 'on' | 'off' {
  if (enabled === undefined) return 'not-configured'
  return enabled ? 'on' : 'off'
}

const CONNECTION_KEYS: Record<ConnectionState, keyof typeof en> = {
  connected: 'connection.connected',
  connecting: 'connection.connecting',
  disconnected: 'connection.error',
}

/**
 * Session-log upload toggle from the mirrored describe answer, when the
 * namespace reported a boolean one; anything else stays unreported.
 * @param namespaces - mirrored namespace views (values never leave this read).
 * @returns the toggle, or undefined when unreported.
 */
function sessionLogEnabled(
  namespaces: readonly { ns: string; value: unknown }[] | undefined,
): boolean | undefined {
  const view = namespaces?.find(candidate => candidate.ns === SESSION_LOG_NAMESPACE)
  if (view === undefined || typeof view.value !== 'object' || view.value === null) return undefined
  const enabled = (view.value as { enabled?: unknown }).enabled
  return typeof enabled === 'boolean' ? enabled : undefined
}

/**
 * Render connection, upload, and diagnostics facts.
 * @param props - live connection/documents hooks, loopback fact, and copy.
 * @returns the Security & privacy rows.
 */
export function SecurityItem({ useConnection, useDocuments, isLoopback, t }:
  PropsRuntime<'settings.general.group.security.item'> & PropsLocale<'settings'> & InjectFace<SecurityItemInjected>) {
  const connection = useConnection(value => value)
  const documents = useDocuments(value => value)
  const namespaces = documents.view?.namespaces
  const upload = sessionLogEnabled(namespaces)
  const download = useCallback((): void => {
    const text = buildSecurityDiagnostics({
      connection,
      isLoopback,
      sessionLogEnabled: upload,
      writable: documents.view?.writable ?? false,
      namespaces: (namespaces ?? []).map(view => ({ ns: view.ns, revision: view.revision })),
      userAgent: navigator.userAgent,
      language: navigator.language,
    })
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'turbo-agent-diagnostics.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }, [connection, isLoopback, namespaces, upload])
  const connectionKey = connection === undefined ? 'connection.connecting' : CONNECTION_KEYS[connection]
  let uploadLabel: string | undefined
  if (upload !== undefined) uploadLabel = upload ? t('security.sessionLog.on') : t('security.sessionLog.off')
  return (
    <>
      <div className={css.row}>
        <div>
          <div className={css.title}>{t('security.connection.title')}</div>
          <div className={css.description}>
            {t(connectionKey)}
            {' · '}
            {isLoopback ? t('security.connection.localOnly') : t('security.connection.remoteHost')}
          </div>
        </div>
      </div>
      {uploadLabel === undefined ? null : (
        <div className={css.row}>
          <div>
            <div className={css.title}>{t('security.sessionLog.title')}</div>
            <div className={css.description}>{t('security.sessionLog.description')}</div>
          </div>
          <div className={css.value}>{uploadLabel}</div>
        </div>
      )}
      <div className={css.row}>
        <div>
          <div className={css.title}>{t('security.diagnostics.title')}</div>
          <div className={css.description}>{t('security.diagnostics.description')}</div>
        </div>
        <button type="button" className={css.button} onClick={download}>{t('security.diagnostics.button')}</button>
      </div>
    </>
  )
}
