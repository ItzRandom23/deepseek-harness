/** Durable settings namespace for product-wide GUI onboarding facts. */
export const WELCOME_NOTICE_SETTINGS_NAMESPACE = 'ui-settings-general'

/** Field storing the last welcome notice version the user acknowledged. */
export const WELCOME_NOTICE_ACK_FIELD = 'welcomeNoticeVersion'

/**
 * Bump only when the notice changes materially and every user should see it
 * again. The acknowledgement is compared for exact equality.
 */
export const WELCOME_NOTICE_VERSION = '2026-09-28.1'

/** Field storing the provider-connect prompt dismissal in the same durable scope. */
export const PROVIDER_CONNECT_DISMISSED_FIELD = 'providerConnectDismissedVersion'

/**
 * Bump only when every user should be asked to connect a provider again.
 * The dismissal is compared for exact equality, like the welcome notice.
 */
export const PROVIDER_CONNECT_DISMISSED_VERSION = '1'
