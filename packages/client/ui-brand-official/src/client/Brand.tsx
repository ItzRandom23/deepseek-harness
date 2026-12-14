import { BrandWordmark } from '@turbo-agent/turbo-client-ui-primitives/client'
import type { SidebarBrandMarkOwnerProps } from '@turbo-agent/turbo-client-ui-sidebar/client'
import styles from './Brand.module.css'

/**
 * Render the official mark with the presentation requested by its host surface.
 * @param props - Host-supplied mark presentation.
 * @returns the official Turbo Agent tile mark.
 */
export function OfficialBrandMark({ size }: SidebarBrandMarkOwnerProps) {
  return <span className={styles.mark} style={{ width: size, height: size }} aria-hidden="true" />
}

/**
 * Render the official name artwork without its independently slotted mark.
 * @returns the official name wordmark.
 */
export function OfficialBrandName() {
  return <BrandWordmark includeMark={false} />
}
