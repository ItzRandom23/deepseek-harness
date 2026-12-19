/** Shared completion and settings-load hooks for onboarding steps. */

import { useCallback, useEffect, useRef } from 'react'
import type { RefObject } from 'react'

/**
 * Complete an onboarding step at most once.
 * @param complete - settings-shell transition that closes this step.
 * @returns the one-shot completion guard and callback.
 */
export function useOnboardingCompletion(complete: () => void): {
  finished: RefObject<boolean>
  finish: () => void
} {
  const finished = useRef(false)
  const finish = useCallback((): void => {
    if (finished.current) return
    finished.current = true
    complete()
  }, [complete])
  return { finished, finish }
}

/**
 * Ask a settings controller to load while its rendered status is idle.
 * @param status - rendered status of the settings-backed step.
 * @param controller - controller owning the load operation.
 */
export function useLoadWhenIdle(status: string, controller: { load(): Promise<void> }): void {
  useEffect(() => {
    if (status === 'idle') void controller.load()
  }, [controller, status])
}
