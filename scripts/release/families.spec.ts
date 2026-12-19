/** Release family discovery, publish order, tag naming, and the bump judgements. */

import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { officialClientBuildEnvironment, writeClientBuildRecord } from '../client-build-environment.ts'
import { ON_DEMAND_BUNDLES } from '../../packages/util/official-bundles/src/bundles.ts'
import { releaseFamily, type ReleaseMember } from './families.ts'
import { compareVersions, nextVendorVersion, planPerPackage, planShared, reachesPayload } from './bump.ts'

/**
 * A release member standing in for a manifest on disk.
 * @param directory - repository-relative package directory.
 * @param name - package name.
 * @param manifest - manifest fields the subject reads.
 * @returns The member.
 */
function member(directory: string, name: string, manifest: Record<string, unknown> = {}): ReleaseMember {
  return { directory, name, version: '0.0.1', manifest }
}

const roots: string[] = []

function write(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}

function buildFixture(environment: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'dsh-release-build-'))
  roots.push(root)
  write(join(root, 'package.json'), `${JSON.stringify({ version: environment.DSH_CLIENT_VERSION ?? '0.0.1' })}\n`)
  write(join(root, 'apps/web/dist/index.html'), '<main></main>')
  write(join(root, 'packages/client/example/lib/client.js'), 'module.exports = {}\n')
  writeClientBuildRecord(root, environment)
  return root
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
  vi.unstubAllEnvs()
})

describe('release families', () => {
  it('publishes all current experimental packages', () => {
    const members = releaseFamily('dsh').members(resolve(import.meta.dirname, '../..'))

    expect(members
      .filter(member => member.directory.startsWith('packages/experimental/'))
      .map(member => member.name)).toEqual([
      '@turbo-agent/turbo-experimental-api-speech-to-text',
      '@turbo-agent/turbo-app-cast',
      '@turbo-agent/turbo-experimental-auto-review',
      '@turbo-agent/turbo-experimental-badge-skill-bundle',
      '@turbo-agent/turbo-experimental-browser-use-chrome-devtools-mcp',
      '@turbo-agent/turbo-experimental-browser-use-playwright-mcp',
      '@turbo-agent/turbo-experimental-browser-use-runtime',
      '@turbo-agent/turbo-experimental-browser-use-stagehand-native',
      '@turbo-agent/turbo-experimental-claude-code-mods',
      '@turbo-agent/turbo-experimental-client-ui-claude-code-mods',
      '@turbo-agent/turbo-client-ui-connectors',
      '@turbo-agent/turbo-experimental-client-ui-cot-translation',
      '@turbo-agent/turbo-client-ui-exec-host',
      '@turbo-agent/turbo-experimental-client-ui-forge',
      '@turbo-agent/turbo-client-ui-im-connector',
      '@turbo-agent/turbo-client-ui-office-frame-forwarding',
      '@turbo-agent/turbo-client-ui-read-aloud',
      '@turbo-agent/turbo-client-ui-sidechat',
      '@turbo-agent/turbo-client-ui-slot-inspector',
      '@turbo-agent/turbo-experimental-client-ui-stats',
      '@turbo-agent/turbo-experimental-client-ui-voice-input',
      '@turbo-agent/turbo-experimental-computer-use-cua-driver-mcp',
      '@turbo-agent/turbo-experimental-computer-use-cua-driver-native',
      '@turbo-agent/turbo-experimental-cot-translation-bundle',
      '@turbo-agent/turbo-cua-animations',
      '@turbo-agent/turbo-cua-bundle',
      '@turbo-agent/turbo-cua-macos',
      '@turbo-agent/turbo-cua-mcp',
      '@turbo-agent/turbo-cua-windows',
      '@turbo-agent/turbo-cua',
      '@turbo-agent/turbo-exec-host-local',
      '@turbo-agent/turbo-exec-host-ssh-config',
      '@turbo-agent/turbo-exec-host-ssh',
      '@turbo-agent/turbo-exec-host',
      '@turbo-agent/turbo-experimental-forge-bundle',
      '@turbo-agent/turbo-experimental-forge-github',
      '@turbo-agent/turbo-forge-gitlab',
      '@turbo-agent/turbo-experimental-forge-session',
      '@turbo-agent/turbo-experimental-forge',
      '@turbo-agent/turbo-frame-forwarding',
      '@turbo-agent/turbo-hook-protocol',
      '@turbo-agent/turbo-hooks-claude-code',
      '@turbo-agent/turbo-hooks-codex',
      '@turbo-agent/turbo-im-bundle',
      '@turbo-agent/turbo-im-connector-lark',
      '@turbo-agent/turbo-im-connector-qq',
      '@turbo-agent/turbo-im-connector',
      '@turbo-agent/turbo-im-session-commands',
      '@turbo-agent/turbo-im-telegram-store',
      '@turbo-agent/turbo-im',
      '@turbo-agent/turbo-experimental-inspector-profile',
      '@turbo-agent/turbo-experimental-inspector',
      '@turbo-agent/turbo-experimental-liveshare-protocol',
      '@turbo-agent/turbo-experimental-liveshare',
      '@turbo-agent/turbo-llm-mock',
      '@turbo-agent/turbo-office-frame-forwarding-bundle',
      '@turbo-agent/turbo-experimental-plugin-market-bundle',
      '@turbo-agent/turbo-experimental-ralph-bundle',
      '@turbo-agent/turbo-read-aloud-bundle',
      '@turbo-agent/turbo-read-aloud',
      '@turbo-agent/turbo-sandbox-policy-git',
      '@turbo-agent/turbo-session-auto-resume',
      '@turbo-agent/turbo-experimental-session-inspector',
      '@turbo-agent/turbo-experimental-session-search',
      '@turbo-agent/turbo-session-title-all-prompts-llm',
      '@turbo-agent/turbo-experimental-session-titles-bundle',
      '@turbo-agent/turbo-skill-badge',
      '@turbo-agent/turbo-speech-to-text-deepseek',
      '@turbo-agent/turbo-experimental-speech-to-text-sensevoice',
      '@turbo-agent/turbo-experimental-speech-to-text',
      '@turbo-agent/turbo-experimental-subagent-oar',
      '@turbo-agent/turbo-experimental-terminal-bundle',
      '@turbo-agent/turbo-terminal-panel',
      '@turbo-agent/turbo-text-to-speech-deepseek',
      '@turbo-agent/turbo-text-to-speech',
      '@turbo-agent/turbo-timeline',
      '@turbo-agent/turbo-tool-exec-host',
      '@turbo-agent/turbo-tool-ralph',
      '@turbo-agent/turbo-tool-session-query',
      '@turbo-agent/turbo-experimental-tool-subagent-oar',
      '@turbo-agent/turbo-tool-terminal',
      '@turbo-agent/turbo-experimental-tool-worktree',
      '@turbo-agent/turbo-experimental-translator',
      '@turbo-agent/turbo-experimental-voice-input-bundle',
      '@turbo-agent/turbo-webhook-github',
      '@turbo-agent/turbo-webhook',
      '@turbo-agent/turbo-experimental-webworker-packer',
      '@turbo-agent/turbo-experimental-webworker-runtime',
      '@turbo-agent/turbo-experimental-worktree',
    ])
  })

  it('excludes private applications from the publish set', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-release-private-'))
    roots.push(root)
    write(join(root, 'apps/public/package.json'), '{"name":"@turbo-agent/turbo-public","version":"0.0.1"}\n')
    write(join(root, 'apps/private/package.json'), '{"name":"@turbo-agent/turbo-private","version":"0.0.1","private":true}\n')

    expect(releaseFamily('dsh').members(root).map(entry => entry.name)).toEqual(['@turbo-agent/turbo-public'])
  })

  it('publishes unlisted experimental packages while retaining private exclusions', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-release-experimental-'))
    roots.push(root)
    write(join(root, 'packages/experimental/prototype/package.json'), JSON.stringify({
      name: '@turbo-agent/turbo-experimental-prototype',
      version: '0.0.1',
      publishConfig: { access: 'public' },
    }))
    write(join(root, 'packages/experimental/inspector/package.json'), JSON.stringify({
      name: '@turbo-agent/turbo-experimental-inspector',
      version: '0.0.1',
      private: true,
    }))

    expect(releaseFamily('dsh').members(root).map(entry => entry.name)).toEqual([
      '@turbo-agent/turbo-experimental-prototype',
    ])
  })

  it('bumps private dsh workspaces without adding release tags', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-release-version-'))
    roots.push(root)
    write(join(root, 'package.json'), '{"version":"0.0.1"}\n')
    write(join(root, 'apps/desktop/package.json'), '{"version":"0.0.1","private":true}\n')
    write(join(root, 'packages/experimental/prototype/package.json'), '{"version":"0.0.1","private":true}\n')
    write(join(root, 'packages/core/unselected/package.json'), '{"version":"0.0.1"}\n')

    const dsh = releaseFamily('dsh')
    const published = member('packages/core/published', '@turbo-agent/turbo-published')
    const { planned } = planShared(dsh, root, [published], '0.0.2')

    expect(planned.map(entry => ({ path: entry.manifestPath, tag: entry.tag }))).toEqual([
      { path: 'package.json', tag: undefined },
      { path: 'packages/core/published/package.json', tag: 'dsh-v0.0.2' },
      { path: 'apps/desktop/package.json', tag: undefined },
      { path: 'packages/experimental/prototype/package.json', tag: undefined },
    ])
  })

  it.each(['0.0.2-alpha.1', '0.0.2-canary.1', '0.0.2-rc.1'])(
    'accepts the explicit dsh prerelease version %s',
    (version) => {
      const root = mkdtempSync(join(tmpdir(), 'dsh-release-prerelease-'))
      roots.push(root)
      write(join(root, 'package.json'), '{"version":"0.0.1"}\n')

      const dsh = releaseFamily('dsh')
      const published = member('packages/core/published', '@turbo-agent/turbo-published')
      const plan = planShared(dsh, root, [published], version)

      expect(plan.version).toBe(version)
      expect(plan.planned[1]?.tag).toBe(`dsh-v${version}`)
    },
  )

  it('names one tag for the whole dsh family and one per vendored package', () => {
    const dsh = releaseFamily('dsh')
    const vendor = releaseFamily('vendor')
    const cli = member('apps/cli', '@turbo-agent/turbo')
    const cordis = { ...member('vendor/cordis', '@deepseek-ai/cordis'), version: '4.0.1' }

    expect(dsh.tagFor(cli)).toBe('dsh-v0.0.1')
    expect(vendor.tagFor(cordis)).toBe('vendor-cordis-v4.0.1')
    // The prefix is constructed, not recovered from a tag: a version with a
    // hyphen would defeat any suffix-stripping.
    expect(vendor.tagPrefixFor({ ...cordis, version: '4.0.0-rc.7' })).toBe('vendor-cordis-v')
    expect(vendor.tagFor({ ...cordis, version: '4.0.0-rc.7' })).toBe('vendor-cordis-v4.0.0-rc.7')
  })

  it('assigns alpha and canary dist-tags only to dsh releases', () => {
    const dsh = releaseFamily('dsh')
    const vendor = releaseFamily('vendor')

    expect(dsh.distTagForVersion('0.0.2-alpha.1')).toBe('alpha')
    expect(dsh.distTagForVersion('0.0.2-canary.1')).toBe('canary')
    expect(dsh.distTagForVersion('0.0.2-rc.1')).toBe('next')
    expect(dsh.distTagForVersion('0.0.2')).toBeUndefined()
    expect(vendor.distTagForVersion('4.0.1-alpha.1')).toBe('next')
    expect(vendor.distTagForVersion('4.0.1-canary.1')).toBe('next')
  })

  it('rejects a family whose members disagree on the shared version', () => {
    const dsh = releaseFamily('dsh')
    const members = [member('apps/cli', '@turbo-agent/turbo'), { ...member('apps/web', '@turbo-agent/turbo-web-frontend'), version: '0.0.2' }]

    expect(() => { dsh.verifyVersions(members) }).toThrow(/must share one version/)
    expect(() => { dsh.verifyVersions([members[0]!]) }).not.toThrow()
  })

  it('accepts independent vendored versions and rejects an unpublishable one', () => {
    const vendor = releaseFamily('vendor')
    const members = [
      { ...member('vendor/cordis', '@deepseek-ai/cordis'), version: '4.0.1' },
      { ...member('vendor/cosmokit', '@deepseek-ai/cosmokit'), version: '1.8.2' },
    ]

    expect(() => { vendor.verifyVersions(members) }).not.toThrow()
    expect(() => { vendor.verifyVersions([{ ...members[0]!, version: 'latest' }]) }).toThrow(/unpublishable version/)
  })

  it('requires a current official client build only for dsh artifacts', () => {
    const dsh = releaseFamily('dsh')
    const vendor = releaseFamily('vendor')
    const officialEnvironment = officialClientBuildEnvironment(resolve(import.meta.dirname, '../..'))
    vi.stubEnv('DSH_CLIENT_COMMIT_HASH', officialEnvironment.DSH_CLIENT_COMMIT_HASH)
    const official = buildFixture(officialEnvironment)
    const defaultBuild = buildFixture({})
    const missing = join(defaultBuild, 'missing')
    write(join(missing, 'package.json'), `${JSON.stringify({ version: officialEnvironment.DSH_CLIENT_VERSION })}\n`)

    expect(() => { dsh.verifyBuildArtifacts(official) }).not.toThrow()
    expect(() => { dsh.verifyBuildArtifacts(defaultBuild) }).toThrow(/DSH_CLIENT_TITLE/)
    expect(() => { dsh.verifyBuildArtifacts(missing) }).toThrow(/record.*missing/)
    expect(() => { vendor.verifyBuildArtifacts(missing) }).not.toThrow()

    write(join(official, 'packages/client/example/lib/client.js'), 'module.exports = { changed: true }\n')
    expect(() => { dsh.verifyBuildArtifacts(official) }).toThrow(/artifacts differ/)
  })

  it('publishes a dependency before its consumer, and orders ties by name', () => {
    const dsh = releaseFamily('dsh')
    const members = [
      member('packages/a/consumer', '@turbo-agent/turbo-consumer', { dependencies: { '@turbo-agent/turbo-library': 'workspace:^' } }),
      member('packages/a/library', '@turbo-agent/turbo-library'),
      member('packages/a/zebra', '@turbo-agent/turbo-zebra'),
    ]

    expect(dsh.publishOrder(members).order.map(entry => entry.name)).toEqual([
      '@turbo-agent/turbo-library',
      '@turbo-agent/turbo-consumer',
      '@turbo-agent/turbo-zebra',
    ])
  })

  it('publishes on-demand catalog members before dsh without adding installed dependencies', () => {
    const dsh = member('apps/cli', '@turbo-agent/turbo')
    const providers = ON_DEMAND_BUNDLES.map(name => member(`packages/subagent/${name}`, name))
    const plan = releaseFamily('dsh').publishOrder([dsh, ...providers])
    expect(plan.order.map(entry => entry.name)).toEqual([...ON_DEMAND_BUNDLES.toSorted(), dsh.name])
    expect(dsh.manifest).toEqual({})
    expect(plan.droppedPeerEdges).toEqual([])
  })

  it('rejects an advertised provider missing from the public release family', () => {
    expect(() => releaseFamily('dsh').publishOrder([member('apps/cli', '@turbo-agent/turbo')]))
      .toThrow('Official catalog prerequisite')
  })

  it('keeps catalog prerequisites ahead of a dsh peer declaration', () => {
    const dsh = member('apps/cli', '@turbo-agent/turbo')
    const providers = ON_DEMAND_BUNDLES.map(name => member(`packages/subagent/${name}`, name, {
      peerDependencies: { '@turbo-agent/turbo': 'workspace:*' },
    }))
    const plan = releaseFamily('dsh').publishOrder([dsh, ...providers])
    expect(plan.order.map(entry => entry.name)).toEqual([...ON_DEMAND_BUNDLES.toSorted(), dsh.name])
    expect(plan.droppedPeerEdges).toEqual(ON_DEMAND_BUNDLES.toSorted().map(name => ({ consumer: name, peer: dsh.name })))
  })

  it.each(['dependencies', 'optionalDependencies', 'peerDependencies'])(
    'requires exact packed DSH %s while preserving external ranges', (section) => {
      const pkg = member('packages/example/provider', '@turbo-agent/turbo-provider')
      const family = releaseFamily('dsh')
      const manifest = { name: pkg.name, version: pkg.version, [section]: { '@turbo-agent/turbo-tools': pkg.version, external: '^4.0.0' } }
      expect(() => { family.validatePackedManifest(pkg, manifest) }).not.toThrow()
      for (const range of ['workspace:*', '^0.0.1', '~0.0.1', '0.0.2', '*']) {
        expect(() => { family.validatePackedManifest(pkg, { ...manifest, [section]: { '@turbo-agent/turbo-tools': range } }) })
          .toThrow(`packed ${section}.@turbo-agent/turbo-tools must equal`)
      }
    },
  )

  it('checks packed identities and preserves independent vendor versions', () => {
    const pkg = member('vendor/example', '@deepseek-ai/example')
    const family = releaseFamily('vendor')
    expect(() => { family.validatePackedManifest(pkg, { name: pkg.name, version: pkg.version, dependencies: { '@turbo-agent/turbo-tools': '^4.0.0' } }) })
      .not.toThrow()
    expect(() => { family.validatePackedManifest(pkg, { name: '@deepseek-ai/other', version: pkg.version }) }).toThrow('packed identity')
    expect(() => { family.validatePackedManifest(pkg, { name: pkg.name, version: '0.0.2' }) }).toThrow('packed identity')
  })

  it('reports a runtime dependency cycle instead of emitting an arbitrary order', () => {
    const dsh = releaseFamily('dsh')
    const members = [
      member('packages/a/left', '@turbo-agent/turbo-left', { dependencies: { '@turbo-agent/turbo-right': 'workspace:^' } }),
      member('packages/a/right', '@turbo-agent/turbo-right', { dependencies: { '@turbo-agent/turbo-left': 'workspace:^' } }),
    ]

    expect(() => { dsh.publishOrder(members) }).toThrow(/dependency cycle/)
  })

  it('publishes a peer before its consumer', () => {
    const dsh = releaseFamily('dsh')
    const members = [
      member('packages/a/consumer', '@turbo-agent/turbo-consumer', { peerDependencies: { '@turbo-agent/turbo-zebra': 'workspace:^' } }),
      member('packages/a/zebra', '@turbo-agent/turbo-zebra'),
    ]

    // Name order alone would place the consumer first; the peer edge moves it.
    expect(dsh.publishOrder(members).order.map(entry => entry.name)).toEqual([
      '@turbo-agent/turbo-zebra',
      '@turbo-agent/turbo-consumer',
    ])
  })

  it('orders around a peer cycle rather than refusing to publish, and reports the edge it dropped', () => {
    const dsh = releaseFamily('dsh')
    const members = [
      member('packages/a/left', '@turbo-agent/turbo-left', { peerDependencies: { '@turbo-agent/turbo-right': 'workspace:^' } }),
      member('packages/a/right', '@turbo-agent/turbo-right', { peerDependencies: { '@turbo-agent/turbo-left': 'workspace:^' } }),
    ]

    // Sibling packages declare each other as peers, and npm treats an unmet peer
    // as a warning, so this pair has to publish rather than fail the release.
    const plan = dsh.publishOrder(members)
    expect(plan.order.map(entry => entry.name)).toEqual([
      '@turbo-agent/turbo-right',
      '@turbo-agent/turbo-left',
    ])
    // One of the two edges has to give, and which one it is belongs in the log.
    expect(plan.droppedPeerEdges).toEqual([
      { consumer: '@turbo-agent/turbo-right', peer: '@turbo-agent/turbo-left' },
    ])
  })

  it('honours an install edge even when a peer cycle surrounds it', () => {
    const dsh = releaseFamily('dsh')
    const members = [
      member('packages/a/base', '@turbo-agent/turbo-base', { peerDependencies: { '@turbo-agent/turbo-consumer': 'workspace:^' } }),
      member('packages/a/consumer', '@turbo-agent/turbo-consumer', {
        dependencies: { '@turbo-agent/turbo-base': 'workspace:^' },
        peerDependencies: { '@turbo-agent/turbo-base': 'workspace:^' },
      }),
    ]

    // The install edge is absolute: base publishes first, and the peer edge that
    // would reverse it is the one dropped.
    const plan = dsh.publishOrder(members)
    expect(plan.order.map(entry => entry.name)).toEqual([
      '@turbo-agent/turbo-base',
      '@turbo-agent/turbo-consumer',
    ])
    expect(plan.droppedPeerEdges).toEqual([
      { consumer: '@turbo-agent/turbo-base', peer: '@turbo-agent/turbo-consumer' },
    ])
  })

  it('refuses an order that would publish a consumer before a dependency it installs', () => {
    const dsh = releaseFamily('dsh')
    const members = [
      member('packages/a/alpha', '@turbo-agent/turbo-alpha', { peerDependencies: { '@turbo-agent/turbo-bravo': 'workspace:^' } }),
      member('packages/a/bravo', '@turbo-agent/turbo-bravo', { peerDependencies: { '@turbo-agent/turbo-charlie': 'workspace:^' } }),
      member('packages/a/charlie', '@turbo-agent/turbo-charlie', { dependencies: { '@turbo-agent/turbo-alpha': 'workspace:^' } }),
    ]

    // A cycle of two peer edges closed by one install edge: dropping a peer edge
    // would order this, and the traversal drops the install edge instead. That
    // order would publish charlie before the alpha it installs, so it is refused
    // here rather than published.
    expect(() => { dsh.publishOrder(members) }).toThrow(/no publish order honours @turbo-agent\/turbo-charlie -> @turbo-agent\/turbo-alpha/)
  })

  it('ignores devDependencies when ordering', () => {
    const dsh = releaseFamily('dsh')
    const members = [
      member('packages/a/alpha', '@turbo-agent/turbo-alpha', { devDependencies: { '@turbo-agent/turbo-zebra': 'workspace:^' } }),
      member('packages/a/zebra', '@turbo-agent/turbo-zebra'),
    ]

    // A dev dependency is absent from the published package, so it must not move
    // the consumer behind it.
    expect(dsh.publishOrder(members).order.map(entry => entry.name)).toEqual([
      '@turbo-agent/turbo-alpha',
      '@turbo-agent/turbo-zebra',
    ])
  })

  it('accepts the harness payload and keeps upstream payloads for vendored packages', () => {
    const dsh = releaseFamily('dsh')
    const vendor = releaseFamily('vendor')
    const harness = member('packages/a/library', '@turbo-agent/turbo-library')
    const vendored = member('vendor/cordis', '@deepseek-ai/cordis')

    expect(() => { dsh.validatePayload(harness, ['package/lib/index.js', 'package/lib/index.js.map', 'package/src/index.ts']) }).not.toThrow()
    expect(() => { vendor.validatePayload(vendored, ['package/lib/index.js', 'package/src/index.ts']) }).not.toThrow()
    expect(() => { vendor.validatePayload(vendored, []) }).toThrow(/empty tarball/)
  })

  it('requires the installed package payload the build stages', () => {
    const dsh = releaseFamily('dsh')
    const installed = member('apps/cli', '@turbo-agent/turbo')

    expect(() => { dsh.validatePayload(installed, ['package/lib/index.js', 'package/src/bin.ts']) })
      .toThrow(/@turbo-agent\/turbo packed no documentation/)
    expect(() => { dsh.validatePayload(installed, ['package/lib/index.js', 'package/docs/guide.md', 'package/src/bin.ts']) })
      .toThrow(/@turbo-agent\/turbo packed no upgrade guide index/)
    const docs = ['package/docs/guide.md', 'package/docs/upgrade-guide/README.md']
    expect(() => { dsh.validatePayload(installed, ['package/lib/index.js', ...docs]) })
      .toThrow(/@turbo-agent\/turbo packed no source/)
    expect(() => { dsh.validatePayload(installed, ['package/lib/index.js', ...docs, 'package/src/bin.ts']) })
      .not.toThrow()
  })

  it('requires a staged documentation tree only for the family that publishes it', () => {
    expect(releaseFamily('dsh').requiresStagedDshDocs).toBe(true)
    expect(releaseFamily('vendor').requiresStagedDshDocs).toBe(false)
  })

  it('drives the installed entry only for the family that publishes one', () => {
    expect(releaseFamily('dsh').installedEntry).toEqual({ packageName: '@turbo-agent/turbo', binPath: 'lib/bin.js' })
    expect(releaseFamily('vendor').installedEntry).toBeUndefined()
  })

  it('rejects an unknown family identifier', () => {
    expect(() => { releaseFamily('native') }).toThrow(/unknown release family/)
  })
})

describe('vendored version baseline', () => {
  it('drops an upstream prerelease segment and increments the patch', () => {
    expect(nextVendorVersion('4.0.0-rc.7', undefined)).toBe('4.0.1')
    expect(nextVendorVersion('1.0.0-rc.5', undefined)).toBe('1.0.1')
    expect(nextVendorVersion('1.8.1', undefined)).toBe('1.8.2')
  })

  it('increments from the last published version when a re-sync restored a lower one', () => {
    // Upstream moved rc.7 -> rc.8 after this repository published 4.0.1;
    // incrementing the manifest alone would name 4.0.1 a second time.
    expect(nextVendorVersion('4.0.0-rc.8', '4.0.1')).toBe('4.0.2')
    expect(nextVendorVersion('4.1.0', '4.0.1')).toBe('4.1.1')
  })

  it('appends a rehearsal prerelease without consuming its release numbers', () => {
    // A rehearsal burns 4.0.1-rc.1 and leaves 4.0.1 free, so the stable release
    // that follows takes those same numbers instead of skipping to 4.0.2.
    expect(nextVendorVersion('4.0.0-rc.7', undefined, 'rc.1')).toBe('4.0.1-rc.1')
    expect(nextVendorVersion('4.0.0-rc.7', '4.0.1-rc.1', 'rc.2')).toBe('4.0.1-rc.2')
    expect(nextVendorVersion('4.0.0-rc.7', '4.0.1-rc.1')).toBe('4.0.1')
    expect(nextVendorVersion('4.0.0-rc.7', '4.0.1')).toBe('4.0.2')
  })

  it('reads every member at the last Cordis release tag, not at its own tags', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-release-vendor-'))
    roots.push(root)
    const git = (...args: string[]) => execFileSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false', ...args])
    const manifest = (directory: string, name: string, version: string) => {
      write(join(root, directory, 'package.json'), `${JSON.stringify({ name, version })}\n`)
    }
    git('init', '-q')
    manifest('vendor/cordis', '@deepseek-ai/cordis', '4.2.0-alpha.1')
    manifest('vendor/cosmokit', '@deepseek-ai/cosmokit', '1.10.0-alpha.1')
    git('add', '-A')
    git('commit', '-q', '-m', 'release')
    // Only the Cordis tag marks the release; cosmokit's own newest tag is older.
    git('tag', 'vendor-cordis-v4.2.0-alpha.1')
    git('tag', 'vendor-cosmokit-v1.8.6-alpha.2')
    manifest('vendor/im/core', '@deepseek-ai/cordis-plugin-im-core', '5.0.0-alpha.0')
    git('add', '-A')
    git('commit', '-q', '-m', 'add im')

    const members = releaseFamily('vendor').members(root)
    const planned = planPerPackage(releaseFamily('vendor'), root, members, 'alpha.2')

    expect(planned.map(entry => [entry.label, entry.to])).toEqual([
      ['vendor/cordis', '4.2.0-alpha.2'],
      ['vendor/cosmokit', '1.10.0-alpha.2'],
      ['vendor/im/core', '5.0.1-alpha.2'],
    ])
  })
})

describe('version precedence', () => {
  it('orders alpha, canary, and release-candidate versions by semver precedence', () => {
    expect(compareVersions('4.0.1-alpha.1', '4.0.1-canary.1')).toBeLessThan(0)
    expect(compareVersions('4.0.1-canary.1', '4.0.1-rc.1')).toBeLessThan(0)
    expect(compareVersions('4.0.1-rc.1', '4.0.1')).toBeLessThan(0)
  })

  it('ranks a release above the prerelease it follows', () => {
    // git --sort=v:refname disagrees, placing 4.0.1-rc.1 above 4.0.1, which is
    // why the newest published version is chosen here rather than by git.
    expect(compareVersions('4.0.1', '4.0.1-rc.1')).toBeGreaterThan(0)
    expect(compareVersions('4.0.1-rc.1', '4.0.1')).toBeLessThan(0)
  })

  it('compares numeric prerelease fields numerically', () => {
    expect(compareVersions('4.0.1-rc.10', '4.0.1-rc.1')).toBeGreaterThan(0)
    expect(compareVersions('4.0.1-rc.2', '4.0.1-rc.10')).toBeLessThan(0)
  })

  it('ranks a numeric field below an alphanumeric one, and a shorter list below a longer', () => {
    expect(compareVersions('4.0.1-1', '4.0.1-alpha')).toBeLessThan(0)
    expect(compareVersions('4.0.1-rc', '4.0.1-rc.1')).toBeLessThan(0)
    expect(compareVersions('4.0.2', '4.0.1')).toBeGreaterThan(0)
    expect(compareVersions('4.0.1-rc.1', '4.0.1-rc.1')).toBe(0)
  })
})

describe('payload change judgement', () => {
  const sourceShipping = member('vendor/cosmokit', '@deepseek-ai/cosmokit', {
    files: ['lib/index.js', 'lib/types/**/*.d.ts', 'src'],
  })
  const buildOutputOnly = member('vendor/cordis', '@deepseek-ai/cordis', {
    files: ['lib/index.js', 'lib/types/**/*.d.ts', 'bin.js'],
  })

  it('counts the manifest and the files npm always publishes', () => {
    expect(reachesPayload(sourceShipping, 'vendor/cosmokit/package.json')).toBe(true)
    expect(reachesPayload(sourceShipping, 'vendor/cosmokit/README.md')).toBe(true)
    expect(reachesPayload(sourceShipping, 'vendor/cosmokit/src/index.ts')).toBe(true)
  })

  it('counts build inputs for a package whose payload is build output', () => {
    // cordis publishes lib/ only, and lib/ is not tracked: without this, a real
    // source change reads as "nothing changed" and the next publish fails on a
    // version whose bytes moved.
    expect(reachesPayload(buildOutputOnly, 'vendor/cordis/src/context.ts')).toBe(true)
    expect(reachesPayload(buildOutputOnly, 'vendor/cordis/tsconfig.json')).toBe(true)
  })

  it('ignores paths no tarball carries', () => {
    expect(reachesPayload(sourceShipping, 'vendor/cosmokit/tests/unit.spec.ts')).toBe(false)
    expect(reachesPayload(sourceShipping, 'vendor/cosmokit/CHANGELOG.md')).toBe(false)
    // The README pattern is deliberately loose: over-reporting a change costs one
    // unnecessary patch bump, while under-reporting fails the next publish on a
    // version whose bytes moved.
    expect(reachesPayload(sourceShipping, 'vendor/cosmokit/README.i18n.yaml')).toBe(true)
    expect(reachesPayload(member('packages/a/library', '@turbo-agent/turbo-library', { files: ['lib/index.js'] }),
      'packages/a/library/tests/library.spec.ts')).toBe(false)
  })
})
