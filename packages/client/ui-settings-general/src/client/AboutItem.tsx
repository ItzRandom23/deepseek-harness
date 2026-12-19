/** About rows for General Settings: attribution and project links. */
import type { PropsLocale, PropsRuntime } from '@turbo-agent/turbo-client-ui-slots/client'
import { HOME_COPY } from '@turbo-agent/turbo-client-ui-primitives/client'
import css from './AboutItem.module.css'
import { feedbackFormUrl } from './product-links.ts'

const REPOSITORY = 'https://github.com/ItzRandom23/deepseek-harness'

const LINKS = [
  { key: 'about.sourceCode', href: REPOSITORY },
  { key: 'about.license', href: `${REPOSITORY}/blob/HEAD/LICENSE` },
  { key: 'about.thirdPartyNotices', href: `${REPOSITORY}/blob/HEAD/THIRD_PARTY_NOTICES.md` },
  { key: 'about.changelog', href: `${REPOSITORY}/blob/HEAD/CHANGELOG.md` },
] as const

/**
 * Render the About rows.
 * @param props - runtime share and localized copy.
 * @returns attribution and project links.
 */
export function AboutItem({ t }: PropsRuntime<'settings.general.group.about.item'> & PropsLocale<'settings'>) {
  return (
    <>
      <div className={css.row}>
        <div className={css.description}>{HOME_COPY.aboutTagline}</div>
      </div>
      <div className={css.row}>
        <div className={css.description}>{t('about.basedOn')}</div>
      </div>
      {feedbackFormUrl === undefined ? null : (
        <div className={css.row}>
          <div className={css.links}>
            <a href={feedbackFormUrl} target="_blank" rel="noopener noreferrer">{t('about.feedback')}</a>
          </div>
          <div className={css.description}>{t('about.feedbackHint')}</div>
        </div>
      )}
      <div className={css.row}>
        <nav className={css.links} aria-label={t('about.sourceCode')}>
          {LINKS.map(link => (
            <a key={link.key} href={link.href} target="_blank" rel="noreferrer">{t(link.key)}</a>
          ))}
        </nav>
      </div>
    </>
  )
}
