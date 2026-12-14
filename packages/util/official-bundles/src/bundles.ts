/** The bundle package names the dsh installation selects, offers, installs on demand, or retires. */

/** Installation-owned defaults used when a shipped profile is first opened. */
export interface ProfileTemplate {
  /** Ordered bundle layer list. */
  bundles: readonly string[]
}

/** The shipped profile templates auto-initialized on first use, by name. */
export const PROFILE_TEMPLATES: Record<string, ProfileTemplate> = {
  acp: {
    bundles: ['@turbo-agent/turbo-base', '@turbo-agent/turbo-acp-app'],
  },
  web: {
    bundles: ['@turbo-agent/turbo-base', '@turbo-agent/turbo-web-app'],
  },
  headless: {
    bundles: ['@turbo-agent/turbo-base', '@turbo-agent/turbo-headless'],
  },
  sdk: {
    bundles: ['@turbo-agent/turbo-base', '@turbo-agent/turbo-sdk-app'],
  },
  'sdk-preset': {
    bundles: ['@turbo-agent/turbo-base', '@turbo-agent/turbo-sdk-app', '@turbo-agent/turbo-sdk-preset'],
  },
  'sdk-minimal': {
    bundles: ['@turbo-agent/turbo-sdk-minimal'],
  },
}

/**
 * Installation-owned bundle tuples that an earlier release wrote into a shipped profile; app-boot replaces an exact
 * match with the {@link PROFILE_TEMPLATES} entry of the same name and leaves every other list untouched.
 */
export const INSTALLATION_OWNED_PROFILE_TUPLES: Readonly<Record<string, readonly string[]>> = {
  headless: ['@turbo-agent/turbo-base', '@turbo-agent/turbo-web-app', '@turbo-agent/turbo-headless'],
}

/** Bundles an earlier release shipped and the installation no longer carries; app-boot removes them from profiles. */
export const RETIRED_BUNDLES: ReadonlySet<string> = new Set([
  // The Web composition mounts Schedule itself
  // ([upgrade guide](../../../../docs/upgrade-guide/v0.2.0-rc.2/schedule-bundle-retired/guide.md)).
  '@turbo-agent/turbo-experimental-schedule-bundle',
  '@turbo-agent/turbo-experimental-agent-team-profile',
  // The Web composition mounts personalized recommendations itself
  // ([upgrade guide](../../../../docs/upgrade-guide/v0.2.2-rc.5/personalized-recommendations-bundle-retired/guide.md)).
  '@turbo-agent/turbo-personalized-recommendations',
  // The Web composition mounts the DeepSeek chat import row itself; the package stays installed as its plugin
  // ([upgrade guide](../../../../docs/upgrade-guide/v0.2.3-alpha.4/deepseek-chat-import-bundle-retired/guide.md)).
  '@turbo-agent/turbo-deepseek-chat-import',
])

/** The bundle list a `dsh plugin` init uses for a name with no shipped template. */
export const DEFAULT_PROFILE_BUNDLES: readonly string[] = ['@turbo-agent/turbo-base']

/**
 * The bundles the dsh installation ships for a person to switch on: each a
 * runtime dependency of the installation that declares `dsh.bundle.patch`,
 * an `icon`, and `./locale/*.json` display metadata, selected by no shipped
 * template, and offered switched off by the plugin manager when listed
 * ([rationale](../../../../.agents/notes/implemented/process/2026-09-15-shipped-optional-bundles.md),
 * [admission](../../../../.agents/notes/implemented/architecture/2026-09-21-experimental-capabilities-as-optional-bundles.md)).
 */
export const OPTIONAL_BUNDLES: readonly string[] = [
  '@turbo-agent/turbo-cua-bundle',
  '@turbo-agent/turbo-cua-mcp',
  '@turbo-agent/turbo-timeline',
  '@turbo-agent/turbo-office-frame-forwarding-bundle',
  '@turbo-agent/turbo-experimental-session-search',
  '@turbo-agent/turbo-experimental-ralph-bundle',
  '@turbo-agent/turbo-experimental-terminal-bundle',
  '@turbo-agent/turbo-experimental-badge-skill-bundle',
  '@turbo-agent/turbo-experimental-session-titles-bundle',
  '@turbo-agent/turbo-experimental-voice-input-bundle',
  '@turbo-agent/turbo-read-aloud-bundle',
  '@turbo-agent/turbo-experimental-cot-translation-bundle',
  '@turbo-agent/turbo-experimental-auto-review',
  '@turbo-agent/turbo-experimental-inspector-profile',
  '@turbo-agent/turbo-experimental-liveshare',
  '@turbo-agent/turbo-experimental-plugin-market-bundle',
  '@turbo-agent/turbo-experimental-tool-worktree',
  '@turbo-agent/turbo-experimental-forge-bundle',
  '@turbo-agent/turbo-session-auto-resume',
  '@turbo-agent/turbo-client-ui-connectors',
  '@turbo-agent/turbo-client-ui-exec-host',
]

/** Public DSH release members available through the ordinary on-demand bundle installer. */
export const ON_DEMAND_BUNDLES: readonly string[] = [
  '@turbo-agent/turbo-subagent-claude-code',
  '@turbo-agent/turbo-subagent-codex',
]

/**
 * The official connector bundles: public DSH release members published at the DSH version and installed separately.
 * The installation does not ship them, and the plugin manager does not list one until a profile installs it.
 * `OFFICIAL_CONNECTOR_CATALOG` embeds their metadata in this order.
 */
export const CONNECTOR_BUNDLES: readonly string[] = [
  '@turbo-agent/turbo-feishu',
  '@turbo-agent/turbo-wecom',
  '@turbo-agent/turbo-dingtalk',
  '@turbo-agent/turbo-tencent-meeting',
  '@turbo-agent/turbo-notion',
  '@turbo-agent/turbo-tencent-docs',
  '@turbo-agent/turbo-linear',
]
