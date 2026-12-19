// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Welcome } from '../src/client/WelcomePage.tsx'
import { resolveDesktopLocale } from '../src/locale.ts'
import type { AccountView } from '@turbo-agent/turbo-deepseek-account/types'
import type { WelcomeSaveResult } from '../src/welcome-api.ts'

afterEach(cleanup)

function mount(language = 'en') {
  cleanup()
  const api = {
    analytics: vi.fn(async () => {}),
    analyticsEnabled: async () => true,
    takeNotice: vi.fn(async () => undefined),
    onAccountState: vi.fn((_listener: (state: AccountView) => void) => () => {}),
    startSignIn: vi.fn(async (): Promise<AccountView> => ({ links: { usageUrl: '', topUpUrl: '' }, status: 'signed-out', attempt: null })),
    cancelSignIn: vi.fn(async (): Promise<AccountView> => ({ links: { usageUrl: '', topUpUrl: '' }, status: 'signed-out', attempt: null })),
    copySignInLink: vi.fn(async () => undefined),
    saveApiKey: vi.fn<(value: string) => Promise<WelcomeSaveResult>>().mockResolvedValue({ ok: true }),
    skip: vi.fn(async () => {}),
    openProviderSetup: vi.fn(async () => {}),
    ...resolveDesktopLocale(language),
  }
  render(<Welcome api={api} />)
  return api
}

describe('shipped desktop welcome', () => {
  it.each(['en', 'zh-CN'])('renders the Turbo Agent brand, tagline, API-key action, and skip action in %s', (language) => {
    const api = mount(language)
    expect(document.title).toBe(api.messages.welcomeTitle)
    expect(document.querySelector('img')?.getAttribute('src')).toBe('assets/welcome-brand.svg')
    expect(document.querySelector('#welcome-heading')?.textContent).toContain('Turbo Agent')
    expect(document.querySelector('#welcome-description')?.textContent).toBe('Do more with fewer tokens.')
    expect(document.querySelector('#sign-in')).toBeNull()
    expect(document.querySelector('#key-form')).toBeNull()
    expect(document.querySelector('#auth-page')).toBeNull()
    expect(screen.queryByText(/sign in/i)).toBeNull()
    expect(document.querySelector('#api-key')?.textContent).toBe(api.messages.welcomeApiKey)
    expect(document.querySelector('#skip-entry')?.textContent).toBe(api.messages.welcomeKeyLater)
    expect(document.querySelectorAll('button')).toHaveLength(2)
  })

  it('opens provider setup from Add API Key and guards duplicate clicks', async () => {
    const api = mount()
    const pending = Promise.withResolvers<undefined>()
    api.openProviderSetup.mockReturnValue(pending.promise)
    fireEvent.click(document.querySelector('#api-key')!)
    fireEvent.click(document.querySelector('#api-key')!)
    expect(api.openProviderSetup).toHaveBeenCalledOnce()
    expect(document.querySelector<HTMLButtonElement>('#api-key')!.disabled).toBe(true)
    expect(document.querySelector<HTMLButtonElement>('#skip-entry')!.disabled).toBe(true)
    await act(async () => { pending.resolve(undefined) })
    expect(document.querySelector<HTMLButtonElement>('#api-key')!.disabled).toBe(false)
    expect(api.skip).not.toHaveBeenCalled()
  })

  it('continues into the workspace without saving credentials', async () => {
    const api = mount()
    fireEvent.click(document.querySelector('#skip-entry')!)
    await vi.waitFor(() => { expect(api.skip).toHaveBeenCalledOnce() })
    expect(api.saveApiKey).not.toHaveBeenCalled()
    expect(api.startSignIn).not.toHaveBeenCalled()
    expect(api.openProviderSetup).not.toHaveBeenCalled()
  })

  it('shows a retryable error if provider setup cannot open', async () => {
    const api = mount()
    api.openProviderSetup.mockRejectedValueOnce(new Error('offline'))
    fireEvent.click(document.querySelector('#api-key')!)
    await vi.waitFor(() => { expect(document.querySelector('#welcome-error')?.textContent).toBe(api.messages.welcomeContinueFailed) })
    api.openProviderSetup.mockResolvedValue(undefined)
    fireEvent.click(document.querySelector('#api-key')!)
    await vi.waitFor(() => { expect(api.openProviderSetup).toHaveBeenCalledTimes(2) })
    expect(document.querySelector('#welcome-error')?.textContent).toBe('')
  })
})
