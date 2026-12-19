/** Animated Turbo Agent mark mask and static SVG fallback for the running Chat status. */
import { FISH_LOGO_PATH, FISH_LOGO_VIEWBOX } from '@turbo-agent/turbo-client-ui-primitives/client'
import css from './ChatView.module.css'

/**
 * Render the decorative running icon; CSS animates the mask and falls back to a static Turbo mark.
 * @returns the current-color mark for the Chat running status.
 */
export function RunningMarkTail() {
  return (
    <span className={css.runningIcon} aria-hidden="true">
      <span className={css.runningMarkMask} />
      <svg className={css.runningMarkStill} width="100%" height="100%" viewBox={`0 0 ${FISH_LOGO_VIEWBOX.width} ${FISH_LOGO_VIEWBOX.height}`} fill="none">
        <path d={FISH_LOGO_PATH} fill="currentColor" />
      </svg>
    </span>
  )
}
