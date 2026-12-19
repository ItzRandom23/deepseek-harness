/** Fail the release audit while owner-supplied product or Store values remain unresolved. */

import { readFileSync } from 'node:fs'

const config = JSON.parse(readFileSync('turbo.config.json', 'utf8'))
const failures = []
const isPlaceholder = value => typeof value !== 'string' || value.trim() === '' || /^<.*>$/.test(value.trim())
const isHttps = value => {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

for (const key of ['feedbackFormUrl', 'privacyPolicyUrl']) {
  if (isPlaceholder(config[key]) || !isHttps(config[key])) failures.push(`${key} must be an absolute HTTPS URL`)
}
if (isPlaceholder(config.supportEmail) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.supportEmail)) {
  failures.push('supportEmail must be a real email address')
}
if (isPlaceholder(config.tagline)) failures.push('tagline must be a non-empty string')
if (isPlaceholder(config.aboutTagline)) failures.push('aboutTagline must be a non-empty string')
if (isPlaceholder(config.homeBadge)) failures.push('homeBadge must be a non-empty string')
if (!Array.isArray(config.homeGreetings) || config.homeGreetings.length === 0 || config.homeGreetings.some(isPlaceholder)) {
  failures.push('homeGreetings must be a non-empty list of strings')
}
if (typeof config.homeAnimation?.enabled !== 'boolean') failures.push('homeAnimation.enabled must be a boolean')
if (typeof config.homeAnimation?.playOncePerLaunch !== 'boolean') failures.push('homeAnimation.playOncePerLaunch must be a boolean')
const store = config.store ?? {}
for (const key of ['packageIdentityName', 'publisher', 'publisherDisplayName']) {
  if (isPlaceholder(store[key])) failures.push(`store.${key} is unresolved`)
}

if (failures.length > 0) {
  console.error('verify-turbo-config: NOT READY — unresolved/invalid owner values:')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exitCode = 1
} else {
  console.log('verify-turbo-config: all product and Store identity values are resolved')
}
