// @vitest-environment jsdom
/** First-run provider-connect gate behavior over the shared Models join. */
import { contextMenuHook, responsiveHooks, themeHooks } from '@turbo-agent/turbo-client-test-runtime'
import type { GlobalStandardProps } from '@turbo-agent/turbo-client-ui-slots/client'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { allowAllAccess, bindSnapshotSelector } from '@turbo-agent/turbo-client-test-runtime'
import { createSnapshotStore } from '@turbo-agent/turbo-client-store'
import { ProviderConnectPrompt } from '../src/client/ProviderConnectPrompt.tsx'
import type { ProviderConnectPromptProps } from '../src/client/ProviderConnectPrompt.tsx'
import { ProviderConnectPromptStore } from '../src/client/provider-connect-store.ts'
import { WelcomeNoticeStore, type WelcomeSection } from '../src/client/welcome-store.ts'
import type { ModelsSettingsState } from '../src/client/store.ts'
import { en } from '../src/client/locales.ts'
import {
  PROVIDER_CONNECT_DISMISSED_FIELD, PROVIDER_CONNECT_DISMISSED_VERSION,
  WELCOME_NOTICE_ACK_FIELD, WELCOME_NOTICE_VERSION,
} from '../src/onboarding-copy.ts'

const useResource = (() => ({ status: 'none' as const, value: undefined, failure: undefined, reload: () => {} })) as GlobalStandardProps['useResource']
const usePanelInfo: GlobalStandardProps['usePanelInfo'] = selector => selector({ activePanelId: null })
const unusedHook = (() => { throw new Error('unused standard hook') }) as never

afterEach(() => {
  cleanup()
  document.getElementById('root')?.remove()
})

/** Durable settings scope stub: writes land in `value` and notify subscribers. */
class FakeScope {
  readonly listeners = new Set<() => void>()
  constructor(public value: WelcomeSection) {}
  getSnapshot() { return { status: 'ready' as const, value: this.value } }
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }
  async set(field: string, fieldValue: unknown): Promise<void> {
    this.value = { ...this.value, [field]: fieldValue }
    for (const listener of this.listeners) listener()
  }
}

function modelsState(configured: boolean): ModelsSettingsState {
  return {
    status: 'ready',
    error: null,
    credentialError: null,
    writable: true,
    namespaces: new Map(),
    rows: [{
      entry: {
        provider: 'deepseek-official',
        displayName: 'DeepSeek',
        settingsNs: 'llm-deepseek',
        settingsPath: [],
        active: true,
      },
      configured: false,
      removable: false,
      adapterNs: 'llm-deepseek',
      apiKeyEnv: 'DEEPSEEK_API_KEY',
      credential: { configured, writable: true },
    }],
  }
}

function harness(options: {
  configured?: boolean
  explicit?: boolean
  dismissed?: boolean
  failDismiss?: boolean
} = {}) {
  if (document.getElementById('root') === null) {
    const appRoot = document.createElement('div')
    appRoot.id = 'root'
    document.body.append(appRoot)
  }
  const scope = new FakeScope(options.dismissed === true
    ? { [PROVIDER_CONNECT_DISMISSED_FIELD]: PROVIDER_CONNECT_DISMISSED_VERSION }
    : {})
  if (options.failDismiss === true) scope.set = async () => {}
  const promptController = new ProviderConnectPromptStore(scope as never)
  const welcomeController = new WelcomeNoticeStore(scope as never)
  const models = createSnapshotStore(modelsState(options.configured ?? false))
  const complete = vi.fn()
  const openSection = vi.fn()
  const props: ProviderConnectPromptProps = {
    stepId: 'provider-connect',
    complete,
    openSection,
    ...(options.explicit === undefined ? {} : { explicit: options.explicit }),
    useSessions: unusedHook,
    useSessionStatus: selector => selector(new Map()),
    usePanelInfo, useSessionRetainInfo: () => undefined, useResource,
    useWorkspaces: unusedHook,
    ...allowAllAccess,
    useContextMenu: contextMenuHook(),
    ...responsiveHooks(), ...themeHooks(),
    controller: { load: vi.fn(async () => {}) } as never,
    useModels: bindSnapshotSelector(models),
    usePrompt: bindSnapshotSelector(promptController.store),
    promptController,
    welcomeController,
    t: key => en[key],
  }
  return { complete, openSection, props, scope }
}

describe('ProviderConnectPrompt', () => {
  it('asks on first run while no provider can serve, and Connect opens Models settings', async () => {
    const { complete, openSection, props, scope } = harness()
    render(<ProviderConnectPrompt {...props} />)
    expect(await screen.findByRole('button', { name: 'Connect a provider' })).toBeTruthy()
    expect(screen.getByText(/needs a model provider/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Connect a provider' }))
    expect(complete).toHaveBeenCalledOnce()
    expect(openSection).toHaveBeenCalledWith('models')
    expect(scope.value[PROVIDER_CONNECT_DISMISSED_FIELD]).toBeUndefined()
    expect(scope.value[WELCOME_NOTICE_ACK_FIELD]).toBeUndefined()
  })

  it('Not now persists the dismissal and settles the welcome notice too', async () => {
    const { complete, props, scope } = harness()
    render(<ProviderConnectPrompt {...props} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Not now' }))
    await waitFor(() => { expect(complete).toHaveBeenCalledOnce() })
    expect(scope.value[PROVIDER_CONNECT_DISMISSED_FIELD]).toBe(PROVIDER_CONNECT_DISMISSED_VERSION)
    expect(scope.value[WELCOME_NOTICE_ACK_FIELD]).toBe(WELCOME_NOTICE_VERSION)
  })

  it('stays quiet after dismissal and completes its step', async () => {
    const { complete, props } = harness({ dismissed: true })
    render(<ProviderConnectPrompt {...props} />)
    await waitFor(() => { expect(complete).toHaveBeenCalledOnce() })
    expect(screen.queryByRole('button', { name: 'Connect a provider' })).toBeNull()
  })

  it('stays quiet when another provider can already serve', async () => {
    const { complete, props } = harness({ configured: true })
    render(<ProviderConnectPrompt {...props} />)
    await waitFor(() => { expect(complete).toHaveBeenCalledOnce() })
    expect(screen.queryByRole('button', { name: 'Connect a provider' })).toBeNull()
  })

  it('shows again on an explicit request despite the dismissal', async () => {
    const { complete, props } = harness({ dismissed: true, explicit: true })
    render(<ProviderConnectPrompt {...props} />)
    expect(await screen.findByRole('button', { name: 'Connect a provider' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Connect a provider' }))
    expect(complete).toHaveBeenCalledOnce()
  })

  it('stands down while the desktop onboarding overlay owns first run', async () => {
    const marker = document.createElement('div')
    marker.dataset.desktopOnboarding = 'welcome'
    document.body.append(marker)
    try {
      const { complete, props } = harness()
      render(<ProviderConnectPrompt {...props} />)
      await waitFor(() => { expect(complete).toHaveBeenCalledOnce() })
      expect(screen.queryByRole('button', { name: 'Connect a provider' })).toBeNull()
    } finally {
      marker.remove()
    }
  })

  it('keeps the prompt open with an error when the dismissal cannot persist', async () => {
    const { complete, props } = harness({ failDismiss: true })
    render(<ProviderConnectPrompt {...props} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Not now' }))
    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(complete).not.toHaveBeenCalled()
  })
})
