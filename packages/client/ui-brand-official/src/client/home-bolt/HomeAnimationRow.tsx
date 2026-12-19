/** General Settings switch for the optional home-screen bolt intro. */
import { useEffect, useState } from 'react'
import { HOME_COPY, Switch } from '@turbo-agent/turbo-client-ui-primitives/client'
import type { PropsLocale, PropsRuntime } from '@turbo-agent/turbo-client-ui-slots/client'
import {
  homeAnimationUserEnabled, setHomeAnimationUserEnabled, subscribeHomeAnimationSetting,
} from './animation-settings.ts'
import css from './HomeAnimationRow.module.css'

/** Props for the home-animation preference row. */
export type HomeAnimationRowProps =
  PropsRuntime<'settings.general.group.display.item'> & PropsLocale<'brand.official'>

/**
 * Render the switch that disables the home animation for this application profile.
 * @param props - localized copy.
 * @returns the General Settings row.
 */
export function HomeAnimationRow({ t }: HomeAnimationRowProps) {
  const configured = HOME_COPY.homeAnimation.enabled
  const [enabled, setEnabled] = useState(() => homeAnimationUserEnabled())
  useEffect(() => subscribeHomeAnimationSetting(() => { setEnabled(homeAnimationUserEnabled()) }), [])
  return (
    <div className={css.row}>
      <div>
        <div className={css.title}>{t('homeAnimationTitle')}</div>
        <div className={css.description}>{t('homeAnimationDescription')}</div>
      </div>
      <Switch checked={configured && enabled} disabled={!configured} label={t('homeAnimationTitle')}
        onChange={(next) => { setHomeAnimationUserEnabled(next) }} />
    </div>
  )
}
