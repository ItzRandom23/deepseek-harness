import { HOME_COPY } from '@turbo-agent/turbo-client-ui-primitives/client'

const ACTIVE = 'turbo.hero.greeting'
const NEXT = 'turbo.hero.greeting.next'

/**
 * Select one configured greeting for this renderer session. The next session in the same application profile rotates to
 * the following entry; a fresh profile starts at the first entry, giving tests one fixed pick.
 * @returns the greeting chosen for this session.
 */
export function currentHeroGreeting(): string {
  const pool: readonly string[] = HOME_COPY.greetings
  const fallback = pool[0] ?? ''
  if (typeof window === 'undefined' || process.env.NODE_ENV === 'test') return fallback
  try {
    const active = window.sessionStorage.getItem(ACTIVE)
    if (active !== null && pool.includes(active)) return active
    const pointer = Number.parseInt(window.localStorage.getItem(NEXT) ?? '0', 10)
    const index = Number.isSafeInteger(pointer) && pointer >= 0 ? pointer % pool.length : 0
    const chosen = pool[index] ?? fallback
    window.sessionStorage.setItem(ACTIVE, chosen)
    window.localStorage.setItem(NEXT, String((index + 1) % pool.length))
    return chosen
  } catch {
    return fallback
  }
}
