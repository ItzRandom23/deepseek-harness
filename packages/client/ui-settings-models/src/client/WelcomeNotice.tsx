/** Product-wide, versioned preview notice. */

import { useCallback, useEffect } from 'react'
import type { ReactNode } from 'react'
import type { SnapshotStore } from '@turbo-agent/turbo-client-store'
import type { InjectFace, PropsRuntime } from '@turbo-agent/turbo-client-ui-slots/client'
import { Button } from '@turbo-agent/turbo-client-ui-primitives/client'
import type { WelcomeNoticeState, WelcomeNoticeStore } from './welcome-store.ts'
import type { en } from './locales.ts'
import { OnboardingModal } from './OnboardingModal.tsx'
import { useLoadWhenIdle, useOnboardingCompletion } from './onboarding-step.ts'
import css from './WelcomeNotice.module.css'

/** Registration-side dependencies of {@link WelcomeNotice}. */
export interface WelcomeNoticeInjected {
  hooks: {
    /** Durable acknowledgement state. */
    welcome: SnapshotStore<WelcomeNoticeState>
  }
  /** Welcome acknowledgement controller. */
  controller: WelcomeNoticeStore
  /** Onboarding copy. */
  t: (key: keyof typeof en) => string
}

/** Coordinator owner props plus this step's injected face. */
export type WelcomeNoticeProps =
  PropsRuntime<'settings.onboarding'> & InjectFace<WelcomeNoticeInjected>

/**
 * Render the current notice until its exact copy version is acknowledged.
 * @param props - settings-shell owner state and welcome dependencies.
 * @returns the welcome modal or null while the step decides not to show.
 */
export function WelcomeNotice(props: WelcomeNoticeProps): ReactNode {
  const { complete, controller, useWelcome, t } = props
  const state = useWelcome(snapshot => snapshot)
  const { finish } = useOnboardingCompletion(complete)
  useLoadWhenIdle(state.status, controller)

  useEffect(() => {
    if (state.acknowledged) finish()
  }, [finish, state.acknowledged])

  const acknowledge = useCallback(async (): Promise<void> => {
    if (await controller.acknowledge()) finish()
  }, [controller, finish])

  const onAcknowledge = useCallback((): void => { void acknowledge() }, [acknowledge])

  if (state.status === 'idle' || state.status === 'loading' || state.acknowledged) return null

  const paragraphs = t('welcomeBody').split('\n\n')

  return (
    <OnboardingModal title={t('welcomeTitle')} focusTitle>
      <div className={css.copy}>
        {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      </div>
      {state.error === null ? null : <p className={css.error} role="alert">{t('welcomeError')}</p>}
      <div className={css.actions}>
        <Button
          variant="primary"
          className={css.primary}
          disabled={state.status === 'saving'}
          onClick={onAcknowledge}
        >
          {t('welcomeContinue')}
        </Button>
      </div>
    </OnboardingModal>
  )
}
