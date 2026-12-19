import { describe, expect, it } from 'vitest'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { findOpcReservedPaths, prepareStoreAppxPayload } from '../scripts/store-payload.mjs'

const sitePackages = 'resources/runtime/primary-runtime/dependencies/python/Lib/site-packages'
const template = `${sitePackages}/docx/templates/default-docx-template`

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'turbo-store-payload-'))
  const templateRoot = join(root, ...template.split('/'))
  mkdirSync(join(templateRoot, 'word', '_rels'), { recursive: true })
  mkdirSync(join(templateRoot, 'customXml', '_rels'), { recursive: true })
  mkdirSync(join(templateRoot, '_rels'), { recursive: true })
  writeFileSync(join(templateRoot, 'word', '_rels', 'document.xml.rels'), '<Relationships/>')
  writeFileSync(join(templateRoot, 'customXml', '_rels', 'item1.xml.rels'), '<Relationships/>')
  writeFileSync(join(templateRoot, '_rels', '.rels'), '<Relationships/>')
  writeFileSync(join(templateRoot, '[Content_Types].xml'), '<Types/>')
  const templates = join(root, ...`${sitePackages}/docx/templates`.split('/'))
  writeFileSync(join(templates, 'default.docx'), 'PK')
  const distInfo = join(root, ...`${sitePackages}/python_docx-1.2.0.dist-info`.split('/'))
  mkdirSync(distInfo, { recursive: true })
  writeFileSync(join(distInfo, 'RECORD'), 'docx/templates/default-docx-template/[Content_Types].xml,sha256=fixture\n')
  return { root, templateRoot, sitePackagesRoot: join(root, ...sitePackages.split('/')) }
}

describe('Store AppX payload preparation', () => {
  it('lists the reserved paths and removes only the proven-unreferenced python-docx source template', () => {
    const f = fixture()
    try {
      expect(findOpcReservedPaths(f.root)).toHaveLength(7)
      expect(prepareStoreAppxPayload(f.root)).toHaveLength(7)
      expect(existsSync(f.templateRoot)).toBe(false)
      expect(existsSync(join(f.sitePackagesRoot, 'docx', 'templates', 'default.docx'))).toBe(true)
      expect(findOpcReservedPaths(f.root)).toEqual([])
    } finally { rmSync(f.root, { recursive: true, force: true }) }
  })

  it('fails with the offending list for a reserved path outside that template', () => {
    const f = fixture()
    try {
      const bad = join(f.root, 'resources', 'elsewhere', '_rels')
      mkdirSync(bad, { recursive: true })
      expect(() => prepareStoreAppxPayload(f.root)).toThrow('resources/elsewhere/_rels/')
      expect(existsSync(f.templateRoot)).toBe(true)
    } finally { rmSync(f.root, { recursive: true, force: true }) }
  })

  it('refuses to exclude the template when a deployed Python file references it', () => {
    const f = fixture()
    try {
      writeFileSync(join(f.sitePackagesRoot, 'custom.py'), 'path = "docx/templates/default-docx-template"\n')
      expect(() => prepareStoreAppxPayload(f.root)).toThrow('custom.py')
      expect(existsSync(f.templateRoot)).toBe(true)
    } finally { rmSync(f.root, { recursive: true, force: true }) }
  })
})
