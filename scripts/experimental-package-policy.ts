/** Experimental package identities, publication policy, and npm names. */

/**
 * Experimental packages whose npm names omit the experimental prefix, by directory. Every new experimental package
 * belongs here so that promotion keeps its name; isolation checks and plugin-record ownership recognize an unprefixed
 * experimental name only through this map.
 */
export const EXPERIMENTAL_PACKAGE_NAME_EXCEPTIONS: Readonly<Record<string, string>> = {
  'packages/experimental/exec-host-local': '@turbo-agent/turbo-exec-host-local',
  'packages/experimental/exec-host-ssh-config': '@turbo-agent/turbo-exec-host-ssh-config',
  'packages/experimental/exec-host': '@turbo-agent/turbo-exec-host',
  'packages/experimental/exec-host-ssh': '@turbo-agent/turbo-exec-host-ssh',
  'packages/experimental/tool-exec-host': '@turbo-agent/turbo-tool-exec-host',
  'packages/experimental/app-cast': '@turbo-agent/turbo-app-cast',
  'packages/experimental/cua': '@turbo-agent/turbo-cua',
  'packages/experimental/cua-animations': '@turbo-agent/turbo-cua-animations',
  'packages/experimental/cua-bundle': '@turbo-agent/turbo-cua-bundle',
  'packages/experimental/cua-macos': '@turbo-agent/turbo-cua-macos',
  'packages/experimental/cua-mcp': '@turbo-agent/turbo-cua-mcp',
  'packages/experimental/cua-windows': '@turbo-agent/turbo-cua-windows',
  'packages/experimental/timeline': '@turbo-agent/turbo-timeline',
  'packages/experimental/frame-forwarding': '@turbo-agent/turbo-frame-forwarding',
  'packages/experimental/client-ui-office-frame-forwarding': '@turbo-agent/turbo-client-ui-office-frame-forwarding',
  'packages/experimental/office-frame-forwarding-bundle': '@turbo-agent/turbo-office-frame-forwarding-bundle',
  'packages/experimental/tool-session-query': '@turbo-agent/turbo-tool-session-query',
  'packages/experimental/session-title-all-prompts-llm': '@turbo-agent/turbo-session-title-all-prompts-llm',
  'packages/experimental/tool-terminal': '@turbo-agent/turbo-tool-terminal',
  'packages/experimental/terminal-panel': '@turbo-agent/turbo-terminal-panel',
  'packages/experimental/tool-ralph': '@turbo-agent/turbo-tool-ralph',
  'packages/experimental/skill-badge': '@turbo-agent/turbo-skill-badge',
  'packages/experimental/hook-protocol': '@turbo-agent/turbo-hook-protocol',
  'packages/experimental/hooks-claude-code': '@turbo-agent/turbo-hooks-claude-code',
  'packages/experimental/hooks-codex': '@turbo-agent/turbo-hooks-codex',
  'packages/experimental/webhook': '@turbo-agent/turbo-webhook',
  'packages/experimental/webhook-github': '@turbo-agent/turbo-webhook-github',
  'packages/experimental/forge-gitlab': '@turbo-agent/turbo-forge-gitlab',
  'packages/experimental/session-auto-resume': '@turbo-agent/turbo-session-auto-resume',
  'packages/experimental/im': '@turbo-agent/turbo-im',
  'packages/experimental/im-connector': '@turbo-agent/turbo-im-connector',
  'packages/experimental/im-connector-lark': '@turbo-agent/turbo-im-connector-lark',
  'packages/experimental/im-connector-qq': '@turbo-agent/turbo-im-connector-qq',
  'packages/experimental/client-ui-im-connector': '@turbo-agent/turbo-client-ui-im-connector',
  'packages/experimental/im-bundle': '@turbo-agent/turbo-im-bundle',
  'packages/experimental/im-session-commands': '@turbo-agent/turbo-im-session-commands',
  'packages/experimental/im-telegram-store': '@turbo-agent/turbo-im-telegram-store',
  'packages/experimental/speech-to-text-deepseek': '@turbo-agent/turbo-speech-to-text-deepseek',
  'packages/experimental/sandbox-policy-git': '@turbo-agent/turbo-sandbox-policy-git',
  'packages/experimental/client-ui-connectors': '@turbo-agent/turbo-client-ui-connectors',
  'packages/experimental/client-ui-exec-host': '@turbo-agent/turbo-client-ui-exec-host',
  'packages/experimental/text-to-speech': '@turbo-agent/turbo-text-to-speech',
  'packages/experimental/text-to-speech-deepseek': '@turbo-agent/turbo-text-to-speech-deepseek',
  'packages/experimental/read-aloud': '@turbo-agent/turbo-read-aloud',
  'packages/experimental/client-ui-read-aloud': '@turbo-agent/turbo-client-ui-read-aloud',
  'packages/experimental/read-aloud-bundle': '@turbo-agent/turbo-read-aloud-bundle',
  'packages/experimental/client-ui-sidechat': '@turbo-agent/turbo-client-ui-sidechat',
  'packages/experimental/client-ui-slot-inspector': '@turbo-agent/turbo-client-ui-slot-inspector',
  'packages/experimental/llm-mock': '@turbo-agent/turbo-llm-mock',
} satisfies Record<`packages/experimental/${string}`, `@turbo-agent/turbo-${string}`>

/** Legacy npm namespace, allowed only in `LEGACY_PREFIXED_EXPERIMENTAL_PACKAGE_DIRECTORIES`. */
export const EXPERIMENTAL_PACKAGE_NAME_PREFIX = '@turbo-agent/turbo-experimental-'

/** Existing experimental packages that keep the legacy prefix until a rename; this list must not grow. */
export const LEGACY_PREFIXED_EXPERIMENTAL_PACKAGE_DIRECTORIES: readonly string[] = [
  'packages/experimental/api-speech-to-text',
  'packages/experimental/auto-review',
  'packages/experimental/badge-skill-bundle',
  'packages/experimental/browser-use-chrome-devtools-mcp',
  'packages/experimental/browser-use-playwright-mcp',
  'packages/experimental/browser-use-runtime',
  'packages/experimental/browser-use-stagehand-native',
  'packages/experimental/claude-code-mods',
  'packages/experimental/client-ui-claude-code-mods',
  'packages/experimental/client-ui-cot-translation',
  'packages/experimental/client-ui-forge',
  'packages/experimental/client-ui-stats',
  'packages/experimental/client-ui-voice-input',
  'packages/experimental/computer-use-cua-driver-mcp',
  'packages/experimental/computer-use-cua-driver-native',
  'packages/experimental/cot-translation-bundle',
  'packages/experimental/forge',
  'packages/experimental/forge-bundle',
  'packages/experimental/forge-github',
  'packages/experimental/forge-session',
  'packages/experimental/inspector',
  'packages/experimental/inspector-profile',
  'packages/experimental/liveshare',
  'packages/experimental/liveshare-protocol',
  'packages/experimental/plugin-market-bundle',
  'packages/experimental/ralph-bundle',
  'packages/experimental/session-inspector',
  'packages/experimental/session-search',
  'packages/experimental/session-titles-bundle',
  'packages/experimental/speech-to-text',
  'packages/experimental/speech-to-text-sensevoice',
  'packages/experimental/subagent-oar',
  'packages/experimental/terminal-bundle',
  'packages/experimental/tool-subagent-oar',
  'packages/experimental/tool-worktree',
  'packages/experimental/translator',
  'packages/experimental/voice-input-bundle',
  'packages/experimental/webworker-packer',
  'packages/experimental/webworker-runtime',
  'packages/experimental/worktree',
]
const unprefixedNames = new Set(Object.values(EXPERIMENTAL_PACKAGE_NAME_EXCEPTIONS))

/**
 * Identify an experimental npm package independently of its installed directory.
 * @param name - complete npm package name, without a version or subpath.
 * @returns Whether the name uses the legacy prefix or appears in `EXPERIMENTAL_PACKAGE_NAME_EXCEPTIONS`.
 */
export function isExperimentalPackageName(name: string): boolean {
  return name.startsWith(EXPERIMENTAL_PACKAGE_NAME_PREFIX) || unprefixedNames.has(name)
}

/**
 * Find experimental identities in module ids, paths, subpaths, or npm alias specifications.
 * @param reference - package reference or bundler/runtime module identifier.
 * @returns Whether a delimited package name identifies an experimental capability.
 */
export function hasExperimentalPackageReference(reference: string): boolean {
  const normalized = reference.replaceAll('\\', '/')
  return [...normalized.matchAll(/(?:^|[/:\u0000])(@turbo-agent\/[^/@?#:\s]+)(?=$|[/@?#:])/g)]
    .some(([, name]) => name !== undefined && isExperimentalPackageName(name))
}

/**
 * Derive the package-owned plugin record namespace without changing persisted names.
 * @param name - complete experimental npm package name.
 * @returns Capability suffix, or undefined for a non-experimental name.
 */
export function experimentalPackageRecordNamespace(name: string): string | undefined {
  if (!isExperimentalPackageName(name)) return undefined
  return name.slice(name.startsWith(EXPERIMENTAL_PACKAGE_NAME_PREFIX) ? EXPERIMENTAL_PACKAGE_NAME_PREFIX.length : '@turbo-agent/turbo-'.length)
}

/** Experimental packages excluded from public releases and npm baselines. */
export const PRIVATE_EXPERIMENTAL_PACKAGE_DIRECTORIES: readonly string[] = []

/**
 * Whether an experimental package publishes under the default-public policy.
 * @param directory - repository-relative package directory.
 * @param privateDirectories - experimental directories excluded from publication.
 * @returns Whether the package publishes with the dsh family.
 */
export function isPublicExperimentalPackageDirectory(
  directory: string,
  privateDirectories: readonly string[] = PRIVATE_EXPERIMENTAL_PACKAGE_DIRECTORIES,
): boolean {
  return /^packages\/experimental\/[^/]+$/.test(directory)
    && !privateDirectories.includes(directory)
}
