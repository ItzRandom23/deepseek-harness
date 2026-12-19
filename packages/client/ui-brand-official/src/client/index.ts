/** Official Turbo Agent occupants: sidebar artwork, the home bolt layer, and its animation preference. */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@turbo-agent/turbo-client-ui-renderer/client'
import type {} from '@turbo-agent/turbo-client-ui-sidebar/client'
import type {} from '@turbo-agent/turbo-client-ui-conversation/client'
import type {} from '@turbo-agent/turbo-client-locale/client'
import { OfficialBrandMark, OfficialBrandName } from './Brand.tsx'
import { HomeAnimationRow } from './home-bolt/HomeAnimationRow.tsx'
import { HomeBolt } from './home-bolt/HomeBolt.tsx'
import { de, en, es, fr, ja, pt, ru, zh, type BrandOfficialKey } from './locales.ts'

declare module '@turbo-agent/turbo-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** The official brand copy. */
    'brand.official': BrandOfficialKey
  }
}

/** Required services: the UI slot registry and locale dictionaries. */
export const inject = ['slots', 'locale', 'theme']

/**
 * Fill the official sidebar artwork slots.
 * @param ctx - Client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register('brand.official', { en, zh, ja, es, fr, de, ru, pt }), 'ui-brand-official: dictionaries')
  ctx.slots.inject('conversation.hero.frame', () =>
    ctx.slots.register({ name: 'conversation.hero.frame', id: 'home-bolt' }, HomeBolt))
  ctx.slots.inject('conversation.hero.brand.mark', () =>
    ctx.slots.register({ name: 'conversation.hero.brand.mark' }, OfficialBrandMark))
  ctx.slots.inject('settings.general.group.display.item', () => ctx.slots.register({
    name: 'settings.general.group.display.item',
    id: 'home-animation',
    order: 14,
    locale: 'brand.official',
  }, HomeAnimationRow))
  ctx.slots.inject('sidebar.brand.mark', () =>
    ctx.slots.inject('sidebar.brand.name', function* () {
      yield ctx.slots.register({ name: 'sidebar.brand.mark' }, OfficialBrandMark)
      yield ctx.slots.register({ name: 'sidebar.brand.name', locale: 'brand.official' }, OfficialBrandName)
    }))
}
