import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  AGENTS_HOME_DIR_NAME,
  DEFAULT_AGENTS_HOME_DISPLAY,
  DEFAULT_DSH_HOME_DISPLAY,
  DSH_HOME_DIR_NAME,
  agentsHomeDisplay,
  canonicalizeWatchPath,
  defaultAgentsHome,
  defaultDshHome,
  dshCachePath,
  dshHomeDisplay,
  dshHomePath,
  dshPath,
  expandHomePath,
  resolveAgentsHome,
  resolveDshHome,
} from '@turbo-agent/turbo-home-paths'

const fakeHome = vi.hoisted(() => ({ root: '', real: '' }))

vi.mock('node:os', async (original) => {
  const actual = await original<typeof import('node:os')>()
  fakeHome.real = actual.homedir()
  return { ...actual, homedir: () => fakeHome.root || fakeHome.real }
})

afterEach(() => {
  vi.unstubAllEnvs()
  fakeHome.root = ''
})

// Point homedir() at a fresh temporary home holding the given subdirectories.
async function useFakeHome(...directories: string[]): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'dsh-home-paths-'))
  fakeHome.root = root
  for (const directory of directories) await mkdir(join(root, directory))
  return root
}

describe('dsh path helpers', () => {
  it('owns the shared default DSH home directory name', () => {
    expect(DSH_HOME_DIR_NAME).toBe('.turbo')
    expect(DEFAULT_DSH_HOME_DISPLAY).toBe('~/.turbo')
    expect(defaultDshHome()).toBe(join(homedir(), '.turbo'))
  })

  it('expands tilde paths without changing non-tilde paths', () => {
    expect(expandHomePath('~')).toBe(homedir())
    expect(expandHomePath('~/.dsh')).toBe(join(homedir(), '.dsh'))
    expect(expandHomePath('~\\.dsh')).toBe(join(homedir(), '.dsh'))
    expect(expandHomePath('/tmp/.dsh')).toBe('/tmp/.dsh')
    expect(expandHomePath('~other/.dsh')).toBe('~other/.dsh')
  })

  it('resolves explicit path before DSH_HOME and the default', () => {
    const envHome = join(homedir(), 'env-dsh')

    expect(resolveDshHome('/tmp/explicit-dsh', { DSH_HOME: '~/env-dsh' })).toBe(resolve('/tmp/explicit-dsh'))
    expect(resolveDshHome(undefined, { DSH_HOME: '~/env-dsh' })).toBe(envHome)
    expect(resolveDshHome(undefined, {})).toBe(defaultDshHome())
  })

  it('prefers TURBO_HOME over the legacy DSH_HOME', () => {
    expect(resolveDshHome(undefined, { TURBO_HOME: '~/turbo-home', DSH_HOME: '~/env-dsh' })).toBe(join(homedir(), 'turbo-home'))
    expect(resolveDshHome(undefined, { TURBO_HOME: '  ', DSH_HOME: '~/env-dsh' })).toBe(join(homedir(), 'env-dsh'))
  })

  it('treats an empty or whitespace-only DSH_HOME as unset', () => {
    expect(resolveDshHome(undefined, { DSH_HOME: '' })).toBe(defaultDshHome())
    expect(resolveDshHome(undefined, { DSH_HOME: '   ' })).toBe(defaultDshHome())
  })

  it('falls back to an existing legacy ~/.dsh home when ~/.turbo is absent', async () => {
    const root = await useFakeHome('.dsh')
    try {
      expect(defaultDshHome()).toBe(join(root, '.dsh'))
      expect(resolveDshHome(undefined, {})).toBe(join(root, '.dsh'))
      expect(resolveDshHome(undefined, { DSH_HOME: '   ' })).toBe(join(root, '.dsh'))
      expect(dshHomeDisplay(join(root, '.dsh'))).toBe('~/.dsh')
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  })

  it('prefers ~/.turbo when both homes exist', async () => {
    const root = await useFakeHome('.turbo', '.dsh')
    try {
      expect(defaultDshHome()).toBe(join(root, '.turbo'))
      expect(resolveDshHome(undefined, {})).toBe(join(root, '.turbo'))
      expect(dshHomeDisplay(join(root, '.turbo'))).toBe('~/.turbo')
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  })

  it('keeps explicit and environment homes ahead of the legacy fallback', async () => {
    const root = await useFakeHome('.dsh')
    try {
      expect(resolveDshHome('/tmp/explicit-dsh', {})).toBe(resolve('/tmp/explicit-dsh'))
      expect(resolveDshHome(undefined, { TURBO_HOME: '~/turbo-home' })).toBe(join(root, 'turbo-home'))
      expect(resolveDshHome(undefined, { DSH_HOME: '~/env-dsh' })).toBe(join(root, 'env-dsh'))
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  })

  it('defaults to ~/.turbo when neither home exists', async () => {
    const root = await useFakeHome()
    try {
      expect(defaultDshHome()).toBe(join(root, '.turbo'))
      expect(resolveDshHome(undefined, {})).toBe(join(root, '.turbo'))
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  })

  it('joins child segments onto the resolved DSH_HOME', () => {
    vi.stubEnv('DSH_HOME', '~/env-dsh')
    expect(dshHomePath()).toBe(join(homedir(), 'env-dsh'))
    expect(dshHomePath('storages', 'cache')).toBe(join(homedir(), 'env-dsh', 'storages', 'cache'))
  })

  it('labels a resolved home by whether it is the default root', () => {
    expect(dshHomeDisplay(resolve(defaultDshHome()))).toBe('~/.turbo')
    expect(dshHomeDisplay('/some/other/root')).toBe('$TURBO_HOME')
  })

  it('owns the shared default agents home directory name', () => {
    expect(AGENTS_HOME_DIR_NAME).toBe('.agents')
    expect(DEFAULT_AGENTS_HOME_DISPLAY).toBe('~/.agents')
    expect(defaultAgentsHome()).toBe(join(homedir(), '.agents'))
  })

  it('resolves an explicit agents home before DSH_AGENTS_HOME and the default', () => {
    const envHome = join(homedir(), 'env-agents')

    expect(resolveAgentsHome('/tmp/explicit-agents', { DSH_AGENTS_HOME: '~/env-agents' })).toBe(resolve('/tmp/explicit-agents'))
    expect(resolveAgentsHome(undefined, { DSH_AGENTS_HOME: '~/env-agents' })).toBe(envHome)
    expect(resolveAgentsHome(undefined, {})).toBe(defaultAgentsHome())
  })

  it('prefers TURBO_AGENTS_HOME over the legacy DSH_AGENTS_HOME', () => {
    expect(resolveAgentsHome(undefined, { TURBO_AGENTS_HOME: '~/turbo-agents', DSH_AGENTS_HOME: '~/env-agents' })).toBe(join(homedir(), 'turbo-agents'))
  })

  it('treats an empty or whitespace-only DSH_AGENTS_HOME as unset', () => {
    expect(resolveAgentsHome(undefined, { DSH_AGENTS_HOME: '' })).toBe(defaultAgentsHome())
    expect(resolveAgentsHome(undefined, { DSH_AGENTS_HOME: '   ' })).toBe(defaultAgentsHome())
  })

  it('labels a resolved agents home by whether it is the default root', () => {
    expect(agentsHomeDisplay(resolve(defaultAgentsHome()))).toBe('~/.agents')
    expect(agentsHomeDisplay('/some/other/root')).toBe('$TURBO_AGENTS_HOME')
  })

  it.each([
    [undefined, join(homedir(), '.turbo')],
    ['', join(homedir(), '.turbo')],
    ['   ', join(homedir(), '.turbo')],
    ['~/env-dsh', join(homedir(), 'env-dsh')],
    ['./relative-dsh', resolve('./relative-dsh')],
  ] as const)('resolves cache paths with DSH_HOME=%j', (home, expectedHome) => {
    vi.stubEnv('DSH_HOME', home)
    try {
      expect(dshCachePath()).toBe(join(expectedHome, 'cache'))
      expect(dshCachePath('models', 'index.json')).toBe(join(expectedHome, 'cache', 'models', 'index.json'))
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('resolves configured cache homes before the environment', () => {
    vi.stubEnv('DSH_HOME', '~/env-dsh')
    try {
      expect(dshCachePath({ dshHome: '~/explicit-dsh' })).toBe(join(homedir(), 'explicit-dsh', 'cache'))
      expect(dshCachePath({ dshHome: './explicit-dsh' }, 'attachments', 'request-images'))
        .toBe(resolve('./explicit-dsh/cache/attachments/request-images'))
      expect(dshCachePath({}, 'attachments')).toBe(join(homedir(), 'env-dsh', 'cache', 'attachments'))
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it.each([
    [undefined, join(homedir(), '.turbo')],
    ['', join(homedir(), '.turbo')],
    ['~/env-dsh', join(homedir(), 'env-dsh')],
    ['./relative-dsh', resolve('./relative-dsh')],
  ] as const)('resolves category paths with DSH_HOME=%j', (home, expectedHome) => {
    vi.stubEnv('DSH_HOME', home)
    for (const category of ['config', 'data', 'state', 'cache', 'backup'] as const) {
      expect(dshPath(category)).toBe(join(expectedHome, category))
      expect(dshPath(category, 'owner', 'file.json')).toBe(join(expectedHome, category, 'owner', 'file.json'))
    }
  })

  it('resolves a configured category home before the environment', () => {
    vi.stubEnv('DSH_HOME', '~/env-dsh')
    expect(dshPath({ category: 'state', dshHome: '~/explicit-dsh' }, 'logs')).toBe(join(homedir(), 'explicit-dsh', 'state', 'logs'))
    expect(dshPath({ category: 'data', dshHome: undefined })).toBe(join(homedir(), 'env-dsh', 'data'))
  })

  it('canonicalizes a watcher ancestor while preserving a missing suffix', async () => {
    const root = await mkdtemp(join(tmpdir(), 'dsh-watch-path-'))
    const target = join(root, 'target')
    const alias = join(root, 'alias')
    try {
      await mkdir(target)
      await symlink(target, alias, process.platform === 'win32' ? 'junction' : 'dir')
      await expect(canonicalizeWatchPath(alias)).resolves.toBe(await realpath(target))
      await expect(canonicalizeWatchPath(join(alias, 'later', 'config.yml'))).resolves.toBe(
        join(await realpath(target), 'later', 'config.yml'),
      )
      const file = join(root, 'file')
      await writeFile(file, 'not a directory')
      await expect(canonicalizeWatchPath(join(file, 'child'))).rejects.toMatchObject({ code: 'ENOTDIR' })
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  })
})
