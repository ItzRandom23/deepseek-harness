/**
 * Provider-connect prompt state derived from the durable settings scope:
 * the prompt follows the Host section and records its dismissal through it,
 * so answering “Not now” once is remembered across launches and devices
 * that share the Host settings document.
 */

import { createSnapshotStore, type SnapshotStore } from '@turbo-agent/turbo-client-store'
import type { ConfigForm } from '@turbo-agent/turbo-client-ui-settings/client'
import {
  PROVIDER_CONNECT_DISMISSED_FIELD, PROVIDER_CONNECT_DISMISSED_VERSION,
} from '../onboarding-copy.ts'
import type { WelcomeSection } from './welcome-store.ts'

/** State rendered by the provider-connect prompt step. */
export interface ProviderConnectPromptState {
  status: 'idle' | 'loading' | 'ready' | 'saving' | 'error'
  dismissed: boolean
  error: string | null
}

/* v8 ignore next 3 -- closed-union default only defends future source widening */
function assertNever(_value: never): never {
  throw /* plain-error: Closed-union exhaustiveness guard. */ new Error('unexpected provider-connect settings status')
}

/** Coordinates the durable Host dismissal acknowledgement. */
export class ProviderConnectPromptStore {
  /** uSES-safe state source shared by the registered prompt step. */
  readonly store: SnapshotStore<ProviderConnectPromptState> = createSnapshotStore<ProviderConnectPromptState>({
    status: 'idle', dismissed: false, error: null,
  })

  private saving = false
  private following: (() => void) | undefined

  constructor(private readonly scope: ConfigForm<WelcomeSection>) {}

  /**
   * Begin following the bound scope (idempotent) and publish its current answer.
   * @returns settlement after the current answer is published.
   */
  load(): Promise<void> {
    this.following ??= this.scope.subscribe(() => { this.derive() })
    this.derive()
    return Promise.resolve()
  }

  /**
   * Persist this dismissal version through the scope. Success is judged against
   * the state the write left behind, so a refused or failed write reports false
   * after its recovery read settles.
   * @returns true when the Host holds the dismissal.
   */
  async dismiss(): Promise<boolean> {
    this.saving = true
    this.store.update((state) => { state.status = 'saving'; state.error = null })
    try {
      await this.scope.set(PROVIDER_CONNECT_DISMISSED_FIELD, PROVIDER_CONNECT_DISMISSED_VERSION)
    } finally {
      this.saving = false
    }
    this.derive()
    const { dismissed } = this.store.getSnapshot()
    if (!dismissed) {
      this.store.update((state) => {
        state.status = 'error'
        state.error = 'the dismissal did not persist'
      })
    }
    return dismissed
  }

  /** Stop following the scope. */
  dispose(): void {
    this.following?.()
    this.following = undefined
  }

  private derive(): void {
    if (this.saving) return
    const scope = this.scope.getSnapshot()
    switch (scope.status) {
      case 'loading':
        this.store.update((state) => { state.status = 'loading'; state.error = null })
        return
      case 'unavailable':
        this.store.update((state) => {
          state.status = 'error'
          state.dismissed = false
          state.error = 'provider-connect dismissal settings are unavailable'
        })
        return
      case 'ready': {
        const dismissed = scope.value?.[PROVIDER_CONNECT_DISMISSED_FIELD] === PROVIDER_CONNECT_DISMISSED_VERSION
        this.store.update((state) => {
          state.status = 'ready'
          state.dismissed = dismissed
          state.error = null
        })
        return
      }
      /* v8 ignore next -- every current settings scope status is handled above */
      default: return assertNever(scope.status)
    }
  }
}
