/**
 * Welcome-notice state derived from the welcome settings scope: the notice
 * follows the Host section and records its acknowledgement through it.
 */

import type { ConfigForm } from '@turbo-agent/turbo-client-ui-settings/client'
import {
  WELCOME_NOTICE_ACK_FIELD, WELCOME_NOTICE_VERSION,
} from '../onboarding-copy.ts'
import {
  AcknowledgementSettingsStore, type AcknowledgementSection, type AcknowledgementSettingsState,
} from './acknowledgement-store.ts'

/** State rendered by the welcome step. */
export interface WelcomeNoticeState extends AcknowledgementSettingsState {
  acknowledged: boolean
}

/** The welcome section as the notice reads it. */
export type WelcomeSection = AcknowledgementSection

/**
 * Accept any object section verbatim; a malformed durable value reads as an
 * empty section, so the notice treats it as unacknowledged instead of leaving
 * the scope stuck on its previous value.
 * @param section - the wire section value.
 * @returns the section object, or an empty one for non-object values.
 */
export function decodeWelcomeSection(section: unknown): WelcomeSection {
  return typeof section === 'object' && section !== null && !Array.isArray(section)
    ? section as WelcomeSection
    : {}
}

/** Coordinates the durable Host acknowledgement. */
export class WelcomeNoticeStore extends AcknowledgementSettingsStore<WelcomeNoticeState> {
  constructor(scope: ConfigForm<WelcomeSection>) {
    super(scope, {
      initial: { status: 'idle', acknowledged: false, error: null },
      field: WELCOME_NOTICE_ACK_FIELD,
      version: WELCOME_NOTICE_VERSION,
      unavailableError: 'welcome acknowledgement settings are unavailable',
      persistenceError: 'the acknowledgement did not persist',
      setAccepted: (state, acknowledged) => { state.acknowledged = acknowledged },
      isAccepted: state => state.acknowledged,
    })
  }

  /**
   * Persist this copy version through the scope.
   * @returns true when the Host holds the acknowledgement.
   */
  acknowledge(): Promise<boolean> {
    return this.persist()
  }
}
