/** Home frame layer: a faint, one-shot dot-matrix Turbo Agent bolt below the Conversation content. */
import { useEffect, useRef, type ReactNode } from 'react'
import type { GlobalStandardProps } from '@turbo-agent/turbo-client-ui-slots/client'
import type { HeroFrameOwnerProps } from '@turbo-agent/turbo-client-ui-conversation/client'
import type {} from '@turbo-agent/turbo-client-ui-theme/client'
import { HOME_COPY } from '@turbo-agent/turbo-client-ui-primitives/client'
import iconUrl from '../assets/turbo-agent-icon.svg'
import {
  homeAnimationUserEnabled, subscribeHomeAnimationSetting, takeHomeAnimationIntro,
} from './animation-settings.ts'
import { BOLT_ARTWORK } from './bolt-artwork.ts'
import { attachHomeBolt, type HomeBoltHandle } from './renderer.ts'
import css from './HomeBolt.module.css'

/** Frame owner state, the theme hook, and the wrapped scroll body. */
export type HomeBoltProps = HeroFrameOwnerProps & Pick<GlobalStandardProps, 'useTheme'> & { children: ReactNode }

/**
 * Wrap the Conversation scroll body and paint the bolt canvas below the blank-home content.
 * The canvas inherits its color from the active theme and accepts no pointer input.
 * @param props - home state, theme hook, and wrapped content.
 * @returns a layout-neutral frame around the children.
 */
export function HomeBolt({ hero, useTheme, children }: HomeBoltProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const handleRef = useRef<HomeBoltHandle | undefined>(undefined)
  const active = useTheme(snapshot => snapshot.active)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!hero || canvas === null) return
    const handle = attachHomeBolt(canvas, BOLT_ARTWORK, iconUrl)
    handleRef.current = handle
    const configured = HOME_COPY.homeAnimation.enabled
    if (!configured || !homeAnimationUserEnabled()) handle.settle()
    else if (HOME_COPY.homeAnimation.playOncePerLaunch && !takeHomeAnimationIntro()) handle.settle()
    else handle.play()
    const unsubscribe = subscribeHomeAnimationSetting(() => {
      if (!homeAnimationUserEnabled()) handle.settle()
    })
    return () => {
      unsubscribe()
      handle.dispose()
      if (handleRef.current === handle) handleRef.current = undefined
    }
  }, [hero])
  useEffect(() => { handleRef.current?.redraw() }, [active])
  return (
    <div className={css.layer}>
      {hero && <canvas ref={canvasRef} className={css.canvas} data-home-bolt="" aria-hidden="true" />}
      {children}
    </div>
  )
}
