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
if (process.argv.includes('--check')) {
  const current = readFileSync(target, 'utf8')
  if (current !== content) {
    console.error(`gen-product-config: ${target} is stale; run pnpm run gen-product-config`)
    process.exitCode = 1
  } else {
    console.log('gen-product-config: browser feedback link is in sync with turbo.config.json')
  }
} else {
  writeFileSync(target, content)
  console.log(`gen-product-config: wrote ${target}`)
}
