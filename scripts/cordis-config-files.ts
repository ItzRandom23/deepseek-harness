/** Cordis Loader configuration file discovery. */

import { existsSync, globSync, readFileSync, realpathSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'

/**
 * Return repository-relative Cordis Loader YAML paths under `root`.
 *
 * Translation consistency records are YAML sidecars, never Loader inputs.
 * A symlinked config resolves to its target: a Windows checkout without
 * symlink support materializes the link as a text stub whose whole content
 * is the target path, and reading the stub as YAML would reject a valid
 * composition. Both forms resolve to the target; duplicates collapse.
 *
 * @param root Repository root to scan.
 * @returns Sorted repository-relative Loader configuration paths.
 */
export function cordisConfigFiles(root: string): string[] {
  const found = globSync(['**/*cordis*.yml', '**/*cordis*.yaml'], {
    cwd: root,
    exclude: ['.claude/**', 'node_modules/**', 'vendor/**', '**/*.i18n.yaml'],
  })
  const resolved = new Set<string>()
  for (const file of found) {
    try {
      const absolute = realpathSync(join(root, file))
      resolved.add(relative(root, stubTarget(absolute) ?? absolute))
    } catch {
      // A dangling link names no readable config; keep the discovered path so
      // the caller's read reports it instead of silently skipping it.
      resolved.add(file)
    }
  }
  return [...resolved].sort()
}

/**
 * Resolve a materialized-symlink stub (whole content is one relative config
 * path) to the file it names.
 * @param absolute - resolved path of the discovered file.
 * @returns the stub target's real path, or undefined when not a stub.
 */
function stubTarget(absolute: string): string | undefined {
  const content = readFileSync(absolute, 'utf8').trim()
  if (!/^[\w./\\-]+\.ya?ml$/u.test(content)) return undefined
  const target = resolve(dirname(absolute), content)
  return existsSync(target) ? realpathSync(target) : undefined
}
