/** User preference and per-launch guard for the optional home-screen bolt intro. */

const DISABLED_KEY = 'turbo.home-animation.disabled'
const PLAYED_KEY = 'turbo.home-animation.played'
const CHANGE_EVENT = 'turbo:home-animation-setting'

/** @returns whether the user has left the home animation enabled. */
export function homeAnimationUserEnabled(): boolean {
  try {
    return window.localStorage.getItem(DISABLED_KEY) !== '1'
  } catch {
    return true
  }
}

/** @param enabled - whether the user allows the intro and static mark. */
export function setHomeAnimationUserEnabled(enabled: boolean): void {
  try {
    if (enabled) window.localStorage.removeItem(DISABLED_KEY)
    else window.localStorage.setItem(DISABLED_KEY, '1')
  } finally {
    window.dispatchEvent(new Event(CHANGE_EVENT))
  }
}

/**
 * @param listener - callback after the user changes the animation preference.
 * @returns a disposer for the listener.
 */
export function subscribeHomeAnimationSetting(listener: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, listener)
  return () => { window.removeEventListener(CHANGE_EVENT, listener) }
}

/**
 * Claim the once-per-launch intro. A session whose storage is unavailable still animates rather than failing closed.
 * @returns true when this session has not played the intro yet.
 */
export function takeHomeAnimationIntro(): boolean {
  try {
    if (window.sessionStorage.getItem(PLAYED_KEY) === '1') return false
    window.sessionStorage.setItem(PLAYED_KEY, '1')
    return true
  } catch {
    return true
  }
}
