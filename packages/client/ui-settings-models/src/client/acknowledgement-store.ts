/** Shared durable settings-backed acknowledgement state for onboarding steps. */

import { createSnapshotStore, type SnapshotStore } from '@turbo-agent/turbo-client-store'
import type { ConfigForm } from '@turbo-agent/turbo-client-ui-settings/client'

/** Settings scope section accepted by an acknowledgement store. */
export type AcknowledgementSection = Record<string, unknown>

/** Shared UI state fields for one durable acknowledgement. */
export interface AcknowledgementSettingsState {
  status: 'idle' | 'loading' | 'ready' | 'saving' | 'error'
  error: string | null
}

/** Per-step state initialisation and durable field mapping. */
export interface AcknowledgementSettingsOptions<TState extends AcknowledgementSettingsState> {
  initial: TState
  field: string
  version: string
  unavailableError: string
  persistenceError: string
  setAccepted(state: TState, accepted: boolean): void
  isAccepted(state: TState): boolean
}

/* v8 ignore next 3 -- closed-union default only defends future source widening */
function assertNever(_value: never): never {
  throw /* plain-error: Closed-union exhaustiveness guard. */ new Error('unexpected acknowledgement settings status')
}

/** Follow a settings scope and persist one versioned acknowledgement through it. */
export class AcknowledgementSettingsStore<TState extends AcknowledgementSettingsState> {
  /** uSES-safe state source shared by the registered onboarding step. */
  readonly store: SnapshotStore<TState>

  private saving = false
  private following: (() => void) | undefined

  constructor(
    private readonly scope: ConfigForm<AcknowledgementSection>,
    private readonly options: AcknowledgementSettingsOptions<TState>,
  ) {
    this.store = createSnapshotStore<TState>(options.initial)
  }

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
   * Persist the configured version through the scope. Success is judged against
   * the state the write left behind, so a refused or failed write reports false
   * after its recovery read settles.
   * @returns true when the Host holds this version.
   */
  protected async persist(): Promise<boolean> {
    this.saving = true
    this.store.update((state) => { state.status = 'saving'; state.error = null })
    try {
      await this.scope.set(this.options.field, this.options.version)
    } finally {
      this.saving = false
    }
    this.derive()
    const accepted = this.options.isAccepted(this.store.getSnapshot())
    if (!accepted) {
      this.store.update((state) => {
        state.status = 'error'
        state.error = this.options.persistenceError
      })
    }
    return accepted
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
          this.options.setAccepted(state, false)
          state.error = this.options.unavailableError
        })
        return
      case 'ready': {
        const accepted = scope.value?.[this.options.field] === this.options.version
        this.store.update((state) => {
          state.status = 'ready'
          this.options.setAccepted(state, accepted)
          state.error = null
        })
        return
      }
      /* v8 ignore next -- every current settings scope status is handled above */
      default: return assertNever(scope.status)
    }
  }
}
