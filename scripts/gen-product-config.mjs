/** Copy the single owner-edited product config into the browser bundle's typed source module. */

import { readFileSync, writeFileSync } from 'node:fs'

const config = JSON.parse(readFileSync('turbo.config.json', 'utf8'))
const target = 'packages/client/ui-settings-general/src/client/product-config.generated.ts'
const value = String(config.feedbackFormUrl).replaceAll('\\', '\\\\').replaceAll("'", "\\'").replaceAll('\n', '\\n').replaceAll('\r', '\\r')
const content = [
  '/** Generated from turbo.config.json by scripts/gen-product-config.mjs. Do not edit by hand. */',
  `export const feedbackFormUrlRaw = '${value}'`,
  '',
].join('\n')
const taglineTarget = 'apps/desktop/src/welcome-config.generated.ts'
const tagline = String(config.tagline ?? '').replaceAll('\\', '\\\\').replaceAll("'", "\\'").replaceAll('\n', '\\n').replaceAll('\r', '\\r')
const taglineContent = [
  '/** Generated from turbo.config.json by scripts/gen-product-config.mjs. Do not edit by hand. */',
  `export const welcomeTagline = '${tagline}'`,
  '',
].join('\n')
const homeCopyTarget = 'packages/client/ui-primitives/src/client/product-copy.generated.ts'
const quote = value => `'${String(value).replaceAll('\\', '\\\\').replaceAll("'", "\\'").replaceAll('\n', '\\n').replaceAll('\r', '\\r')}'`
const homeCopyContent = [
  '/** Generated from turbo.config.json by scripts/gen-product-config.mjs. Do not edit by hand. */',
  'export const HOME_COPY = {',
  `  greetings: [${config.homeGreetings.map(quote).join(', ')}],`,
  `  badge: ${quote(config.homeBadge)},`,
  `  aboutTagline: ${quote(config.aboutTagline)},`,
  `  homeAnimation: { enabled: ${JSON.stringify(config.homeAnimation.enabled)}, playOncePerLaunch: ${JSON.stringify(config.homeAnimation.playOncePerLaunch)} },`,
  '} as const',
  '',
].join('\n')
if (process.argv.includes('--check')) {
  const current = readFileSync(target, 'utf8')
  const currentTagline = readFileSync(taglineTarget, 'utf8')
  const currentHomeCopy = readFileSync(homeCopyTarget, 'utf8')
  if (current !== content || currentTagline !== taglineContent || currentHomeCopy !== homeCopyContent) {
    console.error(`gen-product-config: generated product config is stale; run pnpm run gen-product-config`)
    process.exitCode = 1
  } else {
    console.log('gen-product-config: browser feedback link and welcome tagline are in sync with turbo.config.json')
  }
} else {
  writeFileSync(target, content)
  writeFileSync(taglineTarget, taglineContent)
  writeFileSync(homeCopyTarget, homeCopyContent)
  console.log(`gen-product-config: wrote ${target}`)
}
