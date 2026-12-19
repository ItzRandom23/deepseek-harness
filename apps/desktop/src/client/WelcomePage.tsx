/** Desktop first-run presentation; provider setup and workspace entry stay in the preload. */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { WelcomeApi } from '../welcome-api.ts'
import { welcomeTagline } from '../welcome-config.generated.ts'

/**
 * Render the first-run entry with a provider-setup action and a skip action.
 * @param props.api - isolated preload API that owns workspace navigation.
 * @returns the native welcome artwork and its two actions.
 */
export function Welcome({ api }: { api: WelcomeApi }) {
  const { messages: m } = api
  const busy = useRef(false)
  const [working, setWorking] = useState<'provider' | 'skip' | undefined>(undefined)
  const [error, setError] = useState('')

  useEffect(() => {
    document.documentElement.lang = api.id
    document.title = m.welcomeTitle
  }, [api.id, m.welcomeTitle])

  const run = useCallback(async (action: 'provider' | 'skip'): Promise<void> => {
    if (busy.current) return
    busy.current = true
    setWorking(action)
    setError('')
    try {
      if (action === 'provider') {
        void api.analytics?.('auth_page_click', { button_name: 'api-key' })
        await api.openProviderSetup()
      } else await api.skip()
    } catch {
      setError(m.welcomeContinueFailed)
    } finally {
      busy.current = false
      setWorking(undefined)
    }
  }, [api, m.welcomeContinueFailed])

  return <>
    <div className="titlebar" aria-hidden="true" />
    <main className="welcome" aria-labelledby="welcome-heading">
      <img className="brand" src="assets/welcome-brand.svg" alt={m.welcomeBrand} width="472" height="40" />
      <div id="tagline">
        <h1 id="welcome-heading"><span>{m.welcomeTaglineBefore}</span><em>{m.welcomeTaglineBrand}</em><span>{m.welcomeTaglineAfter}</span></h1>
        <p id="welcome-description">{welcomeTagline}</p>
      </div>
      <div id="entry-actions" className="actions">
        <button id="api-key" className="primary" type="button" disabled={working !== undefined} aria-busy={working === 'provider'}
          onClick={() => { void run('provider') }}>{m.welcomeApiKey}</button>
        <button id="skip-entry" className="secondary" type="button" disabled={working !== undefined} aria-busy={working === 'skip'}
          onClick={() => { void run('skip') }}>{m.welcomeKeyLater}</button>
        <p id="welcome-error" className="key-error" role="alert" hidden={error === ''}>{error}</p>
      </div>
    </main>
  </>
}
