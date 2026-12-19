/** Generate a CycloneDX 1.6 inventory from the committed pnpm lockfile. */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import yaml from 'js-yaml'

/**
 * Return a package URL for one npm component.
 * @param {string} name - npm package name.
 * @param {string} version - installed version.
 * @returns {string} package URL.
 */
function purl(name, version) {
  if (name.startsWith('@')) {
    const slash = name.indexOf('/')
    return `pkg:npm/%40${name.slice(1, slash)}/${name.slice(slash + 1)}@${version}`
  }
  return `pkg:npm/${name}@${version}`
}

const lock = yaml.load(readFileSync('pnpm-lock.yaml', 'utf8'))
const components = Object.keys(lock.packages ?? {}).map((key) => {
  const at = key.lastIndexOf('@')
  const name = key.slice(0, at)
  const version = key.slice(at + 1)
  return {
    type: 'library',
    'bom-ref': purl(name, version),
    name,
    version,
    purl: purl(name, version),
  }
})
const root = JSON.parse(readFileSync('package.json', 'utf8'))
mkdirSync('.artifacts', { recursive: true })
const bom = {
  bomFormat: 'CycloneDX',
  specVersion: '1.6',
  version: 1,
  metadata: {
    timestamp: new Date().toISOString(),
    component: {
      type: 'application',
      name: 'turbo-agent',
      version: root.version,
    },
  },
  components,
}
writeFileSync(resolve('.artifacts', 'sbom.cdx.json'), `${JSON.stringify(bom, null, 2)}\n`)
console.log(`gen-sbom: wrote ${components.length} components to .artifacts/sbom.cdx.json`)
