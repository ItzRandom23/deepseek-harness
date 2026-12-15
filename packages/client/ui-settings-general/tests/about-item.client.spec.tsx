// @vitest-environment jsdom
import { contextMenuHook, responsiveHooks, themeHooks } from '@turbo-agent/turbo-client-test-runtime'
import type { GlobalStandardProps } from '@turbo-agent/turbo-client-ui-slots/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { allowAllAccess } from '@turbo-agent/turbo-client-test-runtime'
import { AboutItem } from '../src/client/AboutItem.tsx'
import { en } from '../src/client/locales.ts'

afterEach(() => { cleanup(); vi.unstubAllEnvs() })

const useResource = (() => ({ status: 'none' as const, value: undefined, failure: undefined, reload: () => {} })) as GlobalStandardProps['useResource']
const usePanelInfo: GlobalStandardProps['usePanelInfo'] = selector => selector({ activePanelId: null })
const unusedHook = (() => { throw new Error('unused by AboutItem') }) as never
const kit = {
  useSessions: unusedHook,
  useSessionStatus: ((selector: (value: Map<string, never>) => unknown) => selector(new Map<string, never>())) as never,
  usePanelInfo, useSessionRetainInfo: () => undefined, useResource, useWorkspaces: unusedHook,
  ...allowAllAccess,
  useContextMenu: contextMenuHook(),
  ...responsiveHooks(), ...themeHooks(),
}
const t: ComponentProps<typeof AboutItem>['t'] = (key, params) => {
  const template = en[key as keyof typeof en]
  return params === undefined
    ? template
    : template.replace(/\{(\w+)\}/g, (match, name: string) => name in params ? String(params[name]) : match)
}

describe('AboutItem', () => {
  it('shows attribution and project links', () => {
    render(<AboutItem {...kit} t={t} />)
    expect(screen.getByText(en['about.basedOn'])).toBeTruthy()
    expect(screen.getByRole('link', { name: en['about.sourceCode'] }).getAttribute('href'))
      .toBe('https://github.com/ItzRandom23/deepseek-harness')
    expect(screen.getByRole('link', { name: en['about.license'] }).getAttribute('href'))
      .toBe('https://github.com/ItzRandom23/deepseek-harness/blob/HEAD/LICENSE')
    expect(screen.getByRole('link', { name: en['about.thirdPartyNotices'] }).getAttribute('href'))
      .toBe('https://github.com/ItzRandom23/deepseek-harness/blob/HEAD/THIRD_PARTY_NOTICES.md')
    expect(screen.getByRole('link', { name: en['about.changelog'] }).getAttribute('target')).toBe('_blank')
  })
})
