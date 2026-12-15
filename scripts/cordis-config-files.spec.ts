import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { cordisConfigFiles } from './cordis-config-files.ts'

const roots: string[] = []

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

describe('cordisConfigFiles', () => {
  it('finds Loader YAML without treating translation records as configs', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-cordis-config-files-'))
    roots.push(root)
    for (const directory of ['.claude', 'apps/cli/config/examples', 'docs', 'node_modules/pkg', 'vendor/pkg']) {
      mkdirSync(join(root, directory), { recursive: true })
    }
    for (const file of [
      '.claude/hidden.cordis.yml',
      'docs/cordis-primer.i18n.yaml',
      'apps/cli/config/examples/agent.cordis.yaml',
      'apps/cli/config/examples/headless.cordis.yml',
      'node_modules/pkg/hidden.cordis.yml',
      'vendor/pkg/hidden.cordis.yml',
    ]) {
      writeFileSync(join(root, file), '[]\n')
    }

    expect(cordisConfigFiles(root)).toEqual([
      join('apps', 'cli', 'config', 'examples', 'agent.cordis.yaml'),
      join('apps', 'cli', 'config', 'examples', 'headless.cordis.yml'),
    ])
  })

  it('resolves a materialized symlink stub to its target and collapses the duplicate', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-cordis-config-files-'))
    roots.push(root)
    mkdirSync(join(root, 'snapshots', 'acp'), { recursive: true })
    mkdirSync(join(root, 'apps', 'cli', 'profiles'), { recursive: true })
    writeFileSync(join(root, 'snapshots', 'acp', 'target.cordis.yml'), '[]\n')
    // A Windows checkout without symlink support materializes the link as
    // this stub: the target path as the file's entire content.
    writeFileSync(join(root, 'apps', 'cli', 'profiles', 'stub.cordis.yml'), '../../../snapshots/acp/target.cordis.yml')
    expect(cordisConfigFiles(root)).toEqual([join('snapshots', 'acp', 'target.cordis.yml')])
  })

  it('resolves a symlinked config to its target and collapses the duplicate', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-cordis-config-files-'))
    roots.push(root)
    mkdirSync(join(root, 'snapshots', 'acp'), { recursive: true })
    mkdirSync(join(root, 'apps', 'cli', 'profiles'), { recursive: true })
    writeFileSync(join(root, 'snapshots', 'acp', 'target.cordis.yml'), '[]\n')
    try {
      symlinkSync(
        join(root, 'snapshots', 'acp', 'target.cordis.yml'),
        join(root, 'apps', 'cli', 'profiles', 'link.cordis.yml'),
        'file',
      )
    } catch {
      // Windows without Developer Mode cannot create the link; the stub path
      // is the very condition this resolution exists for, so skip quietly.
      return
    }
    expect(cordisConfigFiles(root)).toEqual([join('snapshots', 'acp', 'target.cordis.yml')])
  })
})
