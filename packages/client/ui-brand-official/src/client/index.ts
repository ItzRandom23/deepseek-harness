/** Official Turbo Agent occupants: the sidebar brand slots, in every build profile. */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@turbo-agent/turbo-client-ui-renderer/client'
import type {} from '@turbo-agent/turbo-client-ui-sidebar/client'
import type {} from '@turbo-agent/turbo-client-ui-conversation/client'
import { OfficialBrandMark, OfficialBrandName } from './Brand.tsx'

/** Required services: the UI slot registry. */
export const inject = ['slots']

/**
 * Fill the official sidebar artwork slots.
 * @param ctx - Client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.slots.inject('conversation.hero.brand.mark', () =>
    ctx.slots.register({ name: 'conversation.hero.brand.mark' }, OfficialBrandMark))
  ctx.slots.inject('sidebar.brand.mark', () =>
    ctx.slots.inject('sidebar.brand.name', function* () {
      yield ctx.slots.register({ name: 'sidebar.brand.mark' }, OfficialBrandMark)
      yield ctx.slots.register({ name: 'sidebar.brand.name' }, OfficialBrandName)
    }))
}
