// @vitest-environment jsdom
import { contextMenuHook, responsiveHooks, themeHooks } from '@turbo-agent/turbo-client-test-runtime'
import type { GlobalStandardProps } from '@turbo-agent/turbo-client-ui-slots/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { allowAllAccess, bindSnapshotSelector } from '@turbo-agent/turbo-client-test-runtime'
import { createSnapshotStore } from '@turbo-agent/turbo-client-store'
import type { SettingsMirrorSnapshot } from '@turbo-agent/turbo-client-ui-settings/client'
import { SecurityItem, buildSecurityDiagnostics } from '../src/client/SecurityItem.tsx'
import { en } from '../src/client/locales.ts'

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks() })

const useResource = (() => ({ status: 'none' as const, value: undefined, failure: undefined, reload: () => {} })) as GlobalStandardProps['useResource']
const usePanelInfo: GlobalStandardProps['usePanelInfo'] = selector => selector({ activePanelId: null })
const unusedHook = (() => { throw new Error('unused by SecurityItem') }) as never
const kit = {
  useSessions: unusedHook,
  useSessionStatus: ((selector: (value: Map<string, never>) => unknown) => selector(new Map<string, never>())) as never,
  usePanelInfo, useSessionRetainInfo: () => undefined, useResource, useWorkspaces: unusedHook,
  ...allowAllAccess,
  useContextMenu: contextMenuHook(),
  ...responsiveHooks(), ...themeHooks(),
}
const t = (key: keyof typeof en): string => en[key]

function view(namespaces: readonly { ns: string; revision: number; value: unknown }[]) {
  return createSnapshotStore<SettingsMirrorSnapshot>({
    status: 'ready',
    view: { namespaces: namespaces as never, writable: true, hasDocument: true },
    error: null,
  })
}

type ItemProps = Parameters<typeof SecurityItem>[0]

function renderItem(options: {
  connection?: 'connected' | 'connecting' | 'disconnected'
  isLoopback?: boolean
  namespaces?: readonly { ns: string; revision: number; value: unknown }[]
} = {}) {
  const connection = createSnapshotStore<'connected' | 'connecting' | 'disconnected' | undefined>(options.connection ?? 'connected')
  const documents = view(options.namespaces ?? [{ ns: 'session-log-deepseek', revision: 2, value: { enabled: false } }])
  const props = {
    ...kit, t,
    useConnection: bindSnapshotSelector(connection),
    useDocuments: bindSnapshotSelector(documents),
    isLoopback: options.isLoopback ?? true,
  } as unknown as ItemProps
  return render(<SecurityItem {...props} />)
}

describe('SecurityItem', () => {
  it('shows the connection state, loopback scope, and upload toggle', () => {
    renderItem({ namespaces: [{ ns: 'session-log-deepseek', revision: 2, value: { enabled: true } }] })
    expect(screen.getByText(en['security.connection.title'])).toBeTruthy()
    expect(screen.getByText(`${en['connection.connected']} · ${en['security.connection.localOnly']}`)).toBeTruthy()
    expect(screen.getByText(en['security.sessionLog.title'])).toBeTruthy()
    expect(screen.getByText(en['security.sessionLog.on'])).toBeTruthy()
  })

  it('shows the remote-host scope and the off toggle', () => {
    renderItem({ connection: 'disconnected', isLoopback: false })
    expect(screen.getByText(`${en['connection.error']} · ${en['security.connection.remoteHost']}`)).toBeTruthy()
    expect(screen.getByText(en['security.sessionLog.off'])).toBeTruthy()
  })

  it('omits the upload row when the namespace reported no toggle', () => {
    renderItem({ namespaces: [] })
    expect(screen.queryByText(en['security.sessionLog.title'])).toBeNull()
    expect(screen.getByText(en['security.diagnostics.title'])).toBeTruthy()
  })

  it('downloads a diagnostics report without values or secrets', async () => {
    let downloaded: Blob | undefined
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: (blob: Blob) => { downloaded = blob; return 'blob:diagnostics' },
      revokeObjectURL: () => {},
    })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    renderItem({
      namespaces: [
        { ns: 'session-log-deepseek', revision: 2, value: { enabled: false } },
        { ns: 'llm-pi-ai', revision: 5, value: { providers: { openai: { apiKeyEnv: 'should-not-leak' } } } },
      ],
    })
    fireEvent.click(screen.getByRole('button', { name: en['security.diagnostics.button'] }))
    expect(click).toHaveBeenCalledOnce()
    const text = await downloaded!.text()
    expect(text).not.toContain('should-not-leak')
    expect(JSON.parse(text)).toMatchObject({
      connection: { state: 'connected', loopbackOnly: true },
      sessionLogUpload: 'off',
      settingsWritable: true,
      settingsNamespaces: [
        { ns: 'session-log-deepseek', revision: 2 },
        { ns: 'llm-pi-ai', revision: 5 },
      ],
    })
  })

  it('builds diagnostics with only whitelisted facts', () => {
    const report = JSON.parse(buildSecurityDiagnostics({
      connection: undefined,
      isLoopback: false,
      sessionLogEnabled: undefined,
      writable: false,
      namespaces: [{ ns: 'llm-deepseek', revision: 1 }],
      userAgent: 'test-agent',
      language: 'en',
    })) as Record<string, unknown>
    expect(report).toMatchObject({
      connection: { state: 'unknown', loopbackOnly: false },
      sessionLogUpload: 'not-configured',
      settingsWritable: false,
    })
    expect(Object.keys(report)).not.toContain('value')
  })
})
