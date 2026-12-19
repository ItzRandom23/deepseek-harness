/** Store payload preparation: exclude only the proven-unreferenced python-docx source template. */

import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const TEMPLATE = 'resources/runtime/primary-runtime/dependencies/python/Lib/site-packages/docx/templates/default-docx-template'
const PYTHON_SITE_PACKAGES = 'resources/runtime/primary-runtime/dependencies/python/Lib/site-packages'
const TEMPLATE_RECORD = 'python_docx-1.2.0.dist-info/RECORD'
const TEXT_EXTENSIONS = new Set(['.py', '.pyi', '.json', '.toml', '.cfg', '.ini', '.txt', '.yaml', '.yml', '.rst'])

/**
 * Find OPC-reserved source-template names in a filesystem payload. Archive members are not visited.
 * @param {string} root - unpacked payload directory.
 * @returns {string[]} slash-separated relative directory and file paths that MakeAppx cannot name.
 */
export function findOpcReservedPaths(root) {
  const paths = []
  const walk = directory => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) continue
      const path = join(directory, entry.name)
      const relativePath = relative(root, path).split(sep).join('/')
      if (entry.isDirectory()) {
        if (entry.name === '_rels') paths.push(`${relativePath}/`)
        walk(path)
      } else if (entry.isFile() && (entry.name === '[Content_Types].xml' || entry.name.endsWith('.rels'))) {
        paths.push(relativePath)
      }
    }
  }
  walk(root)
  return paths.sort()
}

/** @param {string} sitePackages - Python site-packages directory. @returns {string[]} text files mentioning the source template. */
function templateReferences(sitePackages) {
  const references = []
  const walk = directory => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) continue
      const path = join(directory, entry.name)
      const relativePath = relative(sitePackages, path).split(sep).join('/')
      if (relativePath === 'docx/templates/default-docx-template' || relativePath.startsWith('docx/templates/default-docx-template/')) continue
      if (entry.isDirectory()) walk(path)
      else if (entry.isFile() && relativePath !== TEMPLATE_RECORD && TEXT_EXTENSIONS.has(entry.name.slice(entry.name.lastIndexOf('.')))) {
        if (readFileSync(path).includes('default-docx-template')) references.push(relativePath)
      }
    }
  }
  walk(sitePackages)
  return references
}

/**
 * Fail on OPC-reserved payload names except the proven-unreferenced python-docx source template; then remove that
 * template and verify MakeAppx's restriction is satisfied. python-docx loads the separate templates/default.docx.
 * @param {string} root - unpacked app payload (win-unpacked).
 * @returns {string[]} reserved paths removed by the deliberate exclusion.
 */
export function prepareStoreAppxPayload(root) {
  const reserved = findOpcReservedPaths(root)
  if (reserved.length === 0) return []
  const prefix = `${TEMPLATE}/`
  const offending = reserved.filter(path => !path.startsWith(prefix))
  if (offending.length > 0) {
    throw new Error(`desktop store: OPC-reserved payload paths must be resolved before AppX packing:\n${offending.map(path => `  - ${path}`).join('\n')}`)
  }
  const templateRoot = join(root, ...TEMPLATE.split('/'))
  const sitePackages = join(root, ...PYTHON_SITE_PACKAGES.split('/'))
  if (!existsSync(join(sitePackages, 'docx', 'templates', 'default.docx'))) {
    throw new Error('desktop store: python-docx default.docx is missing; refusing to exclude its source template')
  }
  const references = templateReferences(sitePackages)
  if (references.length > 0) {
    throw new Error(`desktop store: python-docx source template is referenced by ${references.join(', ')}; refusing to exclude it`)
  }
  rmSync(templateRoot, { recursive: true, force: true })
  const remaining = findOpcReservedPaths(root)
  if (remaining.length > 0) {
    throw new Error(`desktop store: OPC-reserved payload paths remain after exclusion:\n${remaining.map(path => `  - ${path}`).join('\n')}`)
  }
  return reserved
}
