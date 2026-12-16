/** Official Turbo Agent occupants: the sidebar brand slots, in every build profile. */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@turbo-agent/turbo-client-ui-renderer/client'
import type {} from '@turbo-agent/turbo-client-ui-sidebar/client'
import type {} from '@turbo-agent/turbo-client-ui-conversation/client'
import type {} from '@turbo-agent/turbo-client-locale/client'
import { OfficialBrandMark, OfficialBrandName } from './Brand.tsx'
import { de, en, es, fr, ja, pt, ru, zh, type BrandOfficialKey } from './locales.ts'

declare module '@turbo-agent/turbo-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** The official brand copy. */
    'brand.official': BrandOfficialKey
  }
}

/** Required services: the UI slot registry and locale dictionaries. */
export const inject = ['slots', 'locale']

/**
 * Fill the official sidebar artwork slots.
 * @param ctx - Client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register('brand.official', { en, zh, ja, es, fr, de, ru, pt }), 'ui-brand-official: dictionaries')
  ctx.slots.inject('conversation.hero.brand.mark', () =>
    ctx.slots.register({ name: 'conversation.hero.brand.mark' }, OfficialBrandMark))
  ctx.slots.inject('sidebar.brand.mark', () =>
    ctx.slots.inject('sidebar.brand.name', function* () {
      yield ctx.slots.register({ name: 'sidebar.brand.mark' }, OfficialBrandMark)
      yield ctx.slots.register({ name: 'sidebar.brand.name', locale: 'brand.official' }, OfficialBrandName)
    }))
}
