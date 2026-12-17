/**
 * First-run gate step: ask whether to connect a provider before the
 * credential step runs. The ask is independent of the deployment's
 * automatic-credential-onboarding setting: Connect opens the Models
 * settings section, and dismissing it durably (the user answered “Not now”)
 * also settles the automatic credential steps, so the question is not
 * repeated on later launches. Readiness comes from the same
 * provider/settings/credential join as the Models page: any provider the
 * user can already talk to ends the step without asking.
 */
import { useCallback, useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import type { SnapshotStore } from '@turbo-agent/turbo-client-store'
import type { InjectFace, PropsRuntime } from '@turbo-agent/turbo-client-ui-slots/client'
import { Button } from '@turbo-agent/turbo-client-ui-primitives/client'
import type { ModelsSettingsState, ModelsSettingsStore } from './store.ts'
import { onboardingReadiness } from './store.ts'
import type { ProviderConnectPromptState, ProviderConnectPromptStore } from './provider-connect-store.ts'
import type { WelcomeNoticeStore } from './welcome-store.ts'
import type { en } from './locales.ts'
import { OnboardingModal } from './OnboardingModal.tsx'
import css from './ProviderConnectPrompt.module.css'

/** Registration-side dependencies of {@link ProviderConnectPrompt}. */
export interface ProviderConnectPromptInjected {
  hooks: {
    /** Shared Models-page join state, bound by the slot renderer. */
    models: SnapshotStore<ModelsSettingsState>
    /** Durable dismissal state for this prompt. */
    prompt: SnapshotStore<ProviderConnectPromptState>
  }
  /** Shared Models-page join controller. */
  controller: ModelsSettingsStore
  /** Dismissal acknowledgement controller. */
  promptController: ProviderConnectPromptStore
  /** Welcome acknowledgement controller, settled together with a dismissal. */
  welcomeController: WelcomeNoticeStore
  /** Feature copy. */
  t: (key: keyof typeof en) => string
}

/* v8 ignore next 3 -- closed-union defaults only defend future source widening */
function assertNever(_value: never): never {
  throw /* plain-error: Closed-union exhaustiveness guard. */ new Error('unexpected provider-connect onboarding state')
}

/** Slot owner props plus the feature's injected dependencies. */
export type ProviderConnectPromptProps =
  PropsRuntime<'settings.onboarding'> & InjectFace<ProviderConnectPromptInjected>

/**
 * Ask a first-run user with no usable provider whether to connect one.
 * @param props - settings-shell owner state and Models feature dependencies.
 * @returns the prompt modal or null when the step needs no intervention.
 */
export function ProviderConnectPrompt(props: ProviderConnectPromptProps): ReactNode {
  const { complete, openSection, controller, useModels, usePrompt, promptController, welcomeController, t, explicit = false } = props
  const state = useModels(snapshot => snapshot)
  const prompt = usePrompt(snapshot => snapshot)
  const readiness = onboardingReadiness(state)
  const finished = useRef(false)
  const finish = useCallback((): void => {
    if (finished.current) return
    finished.current = true
    complete()
  }, [complete])

  useEffect(() => {
    if (state.status === 'idle') void controller.load()
  }, [controller, state.status])

  useEffect(() => {
    if (prompt.status === 'idle') void promptController.load()
  }, [promptController, prompt.status])

  // The browser-run Desktop profile mounts the account onboarding overlay
  // beside this settings step; that flow owns the first-run ask there.
  const desktopOnboardingActive = typeof document !== 'undefined'
    && document.querySelector('[data-desktop-onboarding]') !== null

  useEffect(() => {
    if (finished.current) return
    if (desktopOnboardingActive
      || readiness.kind === 'adapter-absent'
      || readiness.kind === 'unavailable'
      || (!explicit && readiness.kind === 'provider-ready')
      || (!explicit && prompt.dismissed)) {
      finish()
    }
  }, [desktopOnboardingActive, explicit, finish, prompt.dismissed, readiness.kind])

  const connect = useCallback((): void => {
    finish()
    openSection('models')
  }, [finish, openSection])

  const dismiss = useCallback((): void => {
    void (async (): Promise<void> => {
      if (!await promptController.dismiss()) return
      // Answering No also settles the welcome notice: the user asked not to be
      // onboarded now, so no later step should reopen over that answer.
      await welcomeController.acknowledge()
      finish()
    })()
  }, [finish, promptController, welcomeController])

  if (desktopOnboardingActive) return null
  if (prompt.status === 'idle' || prompt.status === 'loading') return null
  if (!explicit && prompt.dismissed) return null

  switch (readiness.kind) {
    case 'loading':
    case 'adapter-absent':
    case 'unavailable':
      return null
    case 'provider-ready':
      if (!explicit) return null
      break
    case 'credential-missing':
      break
    /* v8 ignore next -- every current readiness variant is handled above */
    default:
      return assertNever(readiness)
  }

  return (
    <OnboardingModal title={t('providerConnectTitle')} focusTitle>
      <div className={css.copy}>
        <p>{t('providerConnectBody')}</p>
      </div>
      {prompt.error === null ? null : <p className={css.error} role="alert">{t('providerConnectError')}</p>}
      <div className={css.actions}>
        <Button
          variant="outline"
          disabled={prompt.status === 'saving'}
          onClick={dismiss}
        >
          {t('providerConnectNo')}
        </Button>
        <Button
          variant="primary"
          className={css.primary}
          disabled={prompt.status === 'saving'}
          onClick={connect}
        >
          {t('providerConnectYes')}
        </Button>
      </div>
    </OnboardingModal>
  )
}
