/**
 * Provider-connect prompt state derived from the durable settings scope:
 * the prompt follows the Host section and records its dismissal through it,
 * so answering “Not now” once is remembered across launches and devices
 * that share the Host settings document.
 */

import type { ConfigForm } from '@turbo-agent/turbo-client-ui-settings/client'
import {
  PROVIDER_CONNECT_DISMISSED_FIELD, PROVIDER_CONNECT_DISMISSED_VERSION,
} from '../onboarding-copy.ts'
import {
  AcknowledgementSettingsStore, type AcknowledgementSettingsState,
} from './acknowledgement-store.ts'
import type { WelcomeSection } from './welcome-store.ts'

/** State rendered by the provider-connect prompt step. */
export interface ProviderConnectPromptState extends AcknowledgementSettingsState {
  dismissed: boolean
}

/** Coordinates the durable Host dismissal acknowledgement. */
export class ProviderConnectPromptStore extends AcknowledgementSettingsStore<ProviderConnectPromptState> {
  constructor(scope: ConfigForm<WelcomeSection>) {
    super(scope, {
      initial: { status: 'idle', dismissed: false, error: null },
      field: PROVIDER_CONNECT_DISMISSED_FIELD,
      version: PROVIDER_CONNECT_DISMISSED_VERSION,
      unavailableError: 'provider-connect dismissal settings are unavailable',
      persistenceError: 'the dismissal did not persist',
      setAccepted: (state, dismissed) => { state.dismissed = dismissed },
      isAccepted: state => state.dismissed,
    })
  }

  /**
   * Persist this dismissal version through the scope.
   * @returns true when the Host holds the dismissal.
   */
  dismiss(): Promise<boolean> {
    return this.persist()
  }
}
