import type { IconProps } from './icons/props.ts'
import iconUrl from './assets/turbo-agent-icon.svg'
import { TURBO_AGENT_WORDMARK_PATH } from './brand-wordmark-artwork.ts'

/** Display options for the Turbo Agent wordmark. */
export interface BrandWordmarkProps extends IconProps {
  /** Whether to include the leading mark; defaults to true. */
  includeMark?: boolean | undefined
  /** Localized product name rendered as artwork text. */
  label: string
}

/**
 * Render the Turbo Agent wordmark.
 * @param props.size - height in px (default 24; width follows the artwork).
 * @param props.className - extra class for layout placement.
 * @param props.includeMark - whether to include the leading mark.
 * @param props.label - localized product name rendered as artwork text.
 * @returns the wordmark svg (aria-hidden decorative brand art).
 */
export function BrandWordmark({ size = 24, className, includeMark = true, label }: BrandWordmarkProps) {
  const width = includeMark ? 150 : 118
  return (
    <svg
      width={(size * width) / 24}
      height={size}
      className={className}
      viewBox={includeMark ? '0 0 150 24' : '32 0 118 24'}
      fill="none"
      aria-hidden="true"
    >
      <title>{label}</title>
      {includeMark && <image href={iconUrl} width="24" height="24" />}
      <path d={TURBO_AGENT_WORDMARK_PATH} fill="currentColor" />
    </svg>
  )
}
