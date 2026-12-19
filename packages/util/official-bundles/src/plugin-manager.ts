/** The package names the plugin manager protects, hides, orders, or marks experimental. */

/**
 * Plugin packages the plugin manager refuses to disable or remove, because management itself needs them; a bundle that
 * contains one is read-only as well. Removing a name drops only this `management-required` refusal; the manager's own
 * entry, installation-carried bundles, and unaddressable rows stay protected by their own rules.
 */
export const PROTECTED_PLUGINS: ReadonlySet<string> = new Set([
  '@turbo-agent/turbo-plugin-manager', '@deepseek-ai/cordis-plugin-loader',
  '@deepseek-ai/cordis-plugin-include', '@turbo-agent/turbo-api-gateway',
  '@turbo-agent/turbo-host-webserver', '@turbo-agent/turbo-client-modules',
  '@turbo-agent/turbo-client-ui-plugin-manager',
  '@turbo-agent/turbo-host-plugin-inventory', '@turbo-agent/turbo-typert-registry',
  '@turbo-agent/turbo-api-remotes', '@turbo-agent/turbo-api-remote-access',
  '@deepseek-ai/cordis-plugin-timer', '@turbo-agent/turbo-client-connection',
  '@turbo-agent/turbo-host-frontend-static', '@turbo-agent/turbo-tools',
  '@turbo-agent/turbo-hmr',
])

/**
 * Built-in profile bundles, the standalone worktree tool, the Computer Use MCP profile
 * bundle, and the execution host option, which have no plugin manager page, also
 * while enabled. Their Host availability and activation stay intact, so a deployment's
 * configuration still enables them.
 */
export const HIDDEN_BUNDLES: ReadonlySet<string> = new Set([
  '@turbo-agent/turbo-base',
  '@turbo-agent/turbo-web-app',
  '@turbo-agent/turbo-desktop-host',
  '@turbo-agent/turbo-headless',
  '@turbo-agent/turbo-sdk-app',
  '@turbo-agent/turbo-sdk-preset',
  '@turbo-agent/turbo-acp-app',
  '@turbo-agent/turbo-sdk-minimal',
  '@turbo-agent/turbo-experimental-tool-worktree',
  '@turbo-agent/turbo-cua-mcp',
  '@turbo-agent/turbo-client-ui-exec-host',
])

/** Bundles whose plugin manager cards and details require the Desktop renderer. */
export const DESKTOP_ONLY_BUNDLES: ReadonlySet<string> = new Set([
  '@turbo-agent/turbo-office-frame-forwarding-bundle',
])

/**
 * The optional bundles the plugin manager's main and More lists rank first, in this order. {@link MORE_BUNDLES}, not
 * this list, decides whether a bundle appears on the main list.
 */
export const EXTENSION_BUNDLES: readonly string[] = [
  '@turbo-agent/turbo-cua-bundle',
  '@turbo-agent/turbo-experimental-voice-input-bundle',
  '@turbo-agent/turbo-read-aloud-bundle',
  '@turbo-agent/turbo-experimental-plugin-market-bundle',
]

/**
 * The optional bundles the plugin manager's main list leaves out until the profile enables them; its More list,
 * which includes every eligible bundle, ranks them last in this order.
 */
export const MORE_BUNDLES: readonly string[] = [
  '@turbo-agent/turbo-experimental-inspector-profile',
  '@turbo-agent/turbo-experimental-auto-review',
  '@turbo-agent/turbo-timeline',
  '@turbo-agent/turbo-experimental-terminal-bundle',
  '@turbo-agent/turbo-experimental-cot-translation-bundle',
  '@turbo-agent/turbo-experimental-session-search',
  '@turbo-agent/turbo-experimental-session-titles-bundle',
  '@turbo-agent/turbo-experimental-badge-skill-bundle',
  '@turbo-agent/turbo-experimental-ralph-bundle',
  '@turbo-agent/turbo-office-frame-forwarding-bundle',
  '@turbo-agent/turbo-session-auto-resume',
  '@turbo-agent/turbo-subagent-codex',
  '@turbo-agent/turbo-subagent-claude-code',
]

/** Official bundles the plugin manager marks with the Experimental badge. */
export const EXPERIMENTAL_BUNDLES: ReadonlySet<string> = new Set([
  '@turbo-agent/turbo-cua-bundle',
  '@turbo-agent/turbo-cua-mcp',
  '@turbo-agent/turbo-timeline',
  '@turbo-agent/turbo-experimental-terminal-bundle',
  '@turbo-agent/turbo-experimental-voice-input-bundle',
  '@turbo-agent/turbo-read-aloud-bundle',
  '@turbo-agent/turbo-experimental-auto-review',
  '@turbo-agent/turbo-experimental-inspector-profile',
  '@turbo-agent/turbo-experimental-forge-bundle',
  '@turbo-agent/turbo-experimental-tool-worktree',
  '@turbo-agent/turbo-experimental-cot-translation-bundle',
  '@turbo-agent/turbo-experimental-session-search',
  '@turbo-agent/turbo-experimental-session-titles-bundle',
  '@turbo-agent/turbo-experimental-badge-skill-bundle',
  '@turbo-agent/turbo-experimental-ralph-bundle',
  '@turbo-agent/turbo-experimental-plugin-market-bundle',
  '@turbo-agent/turbo-experimental-liveshare',
  '@turbo-agent/turbo-session-auto-resume',
  '@turbo-agent/turbo-client-ui-connectors',
  '@turbo-agent/turbo-client-ui-exec-host',
  '@turbo-agent/turbo-office-frame-forwarding-bundle',
])
