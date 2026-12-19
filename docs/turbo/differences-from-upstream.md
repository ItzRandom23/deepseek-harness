# How Turbo Agent differs from DeepSeek Harness

Baseline: the fork point is tag `dsh-v0.3.0-rc.1`, and `git diff --stat` against that tag on branch `turbo-agent-work` reports 109 commits and 9,366 changed files at assessment time. The large file count includes package rescoping, generated catalogs, tests, and asset moves; the behavioral differences are summarized here.

## What is the same

Turbo Agent keeps the upstream core architecture: Cordis’s everything-is-a-plugin composition, profiles and layered patches, the agent/session loop, durable sessions, workspace tools, subagents, workflows, skills, MCP connections, model-provider adapters, and the MIT license. Existing DeepSeek provider routes and credential names still load. Upstream session data is read unchanged; compatibility code remains where released identifiers or user files depend on it.

## Branding and identity

The display name is Turbo Agent, the npm scope is `@turbo-agent`, the CLI commands are `turbo-agent` and `tbagent`, and the Store identity is `IRInteractiveStudios.TurboAgent` (product id retained in `turbo.config.json`). The primary home variables are `TURBO_HOME` and `TURBO_AGENTS_HOME`; `DSH_HOME` and the `~/.dsh` fallback remain for old data. The primary deep link is `turbo-agent://`, while old `dsh://open` links still only focus the window. The logo and horizontal lockup come from the Turbo Agent source artwork; the old whale and DeepSeek wordmark are being removed. The vendor `@deepseek-ai/cordis` package name, existing session format, and legacy environment names are deliberate compatibility carve-outs.

## Accounts and providers

The shipped Web and Desktop app requires no sign-in. The welcome screen offers only **Add API Key** and **Set up later**; Add API Key opens Settings → Models rather than an account sign-in. No provider or model is preselected. DeepSeek is kept as an optional preset that a user must configure with their own credential. First-run setup covers OpenAI-compatible endpoints, Anthropic-style and local providers, and custom endpoints. Legacy `deepseek-account-platform/*` credential records are removed by an idempotent startup cleanup that preserves unrelated API keys and settings; the offline `migrate:legacy-account` command remains.

## Privacy

Session telemetry, session-log upload, and Desktop product analytics are disabled by default. The default Desktop profile also disables remote-config fetching. A clean-profile blocked-network startup test observed no outbound request. Feedback is a link to the configured external Google Form opened in the browser/new tab; it attaches no diagnostics, prompts, or files. The app only contacts a model provider after the user configures one, and Store builds must keep the in-app auto-updater disabled. Owner-supplied feedback, support, and privacy URLs are still placeholders and block release.

## Agent modes and safety

Plan mode enforces a read-only execution guard: tools not explicitly marked `readOnly` are denied, including shell, writes, package installation, delegation, and unmarked plugin/MCP tools; the same guard covers tools called through PTC. Code Review sets that read-only guard continuously. The default session policy is workspace-write with approval `ask`.

Reasoning effort can be set per preset: Forge, Batch, Docs Writer, and Cordis default to `low`; Code Review and Log Analyst default to `high`; plan mode raises the active effort to `high` and restores the preset default afterwards. An explicit user choice wins. Unit and integration tests cover the controller and guards, but the shipped-profile Plan and Code Review end-to-end matrix is still a documented gap.

## Token optimizations

| Feature | Flag | Default | Evidence |
|---|---|---|---|
| Byte-stable system prompt/tool prefix | system-prompt `toolOrder` | Always enabled | Keyless test and recorded-corpus baseline (61.3% cache-hit rate in recorded traffic); not a live A/B result |
| Tool-output shaping | spill-policy `stripAnsi`, `collapseDuplicateLines` | Off in shipped bundle; opt-in | Synthetic fixture only (1,976 → 793 estimated tokens); heuristic |
| Repeated-result dedupe in compaction | tool-result-pruner `dedupeRepeatedResults`, `dedupeMinChars` | Off by default | Synthetic fixture only (12,000 → 4,146 characters); heuristic |
| Lazy tool loading | tool-lazy-loader `defer` | Opt-in, empty list shipped | Synthetic 30-schema fixture (3,660 → 94 estimated tokens); heuristic |
| Model routing | compaction `summarizationProvider/Model`; subagent `agentOptions`; `tool-subagent-cheap` | Parent route; cheap row disabled | Route behavior tested; price gap is deployment-specific |
| Repeat-call loop break | repeat-tool-reminder `mode: 'block'` | `remind` shipped; block opt-in | Tests confirm blocking; no token figure claimed |

The source of these entries is [optimizations.md](optimizations.md) and its keyless [baseline.md](baseline.md). [live-results.md](live-results.md) says the live A/B was not run, so no live token-savings percentage, money saving, or task-success parity is claimed. “Spend less” and similar claims require evidence there before appearing in the README or Store listing.

## Security and release engineering

The fork adds `SECURITY.md`, a [threat model](../security/threat-model.md), accepted-advisory records, an SBOM generator, production-advisory verification, a gitleaks rule set and CI lanes, dependency updates that cleared the recorded production advisories, and a TEST-ONLY Windows Store AppX build mode with `runFullTrust`, the `turbo-agent` and legacy `dsh` protocols, and 35 Store tile assets. The locally built package is not yet an approved Store submission. Secret scanning was previously green at an older head; the current session has no gitleaks binary, and current CI runs have not completed green.

## Known gaps and upstream-equal areas

The shared core architecture, provider framework, tools, plugin API, session format, and license remain upstream-derived and behave as upstream does except for the changes listed in this document. The fork still has open release blockers: coverage is red at the last full run, the owner URLs are placeholders, the certificate is untrusted, current-head Store packaging is not revalidated, the whale loading asset remains, and the full shipped-preset mode matrix is incomplete. The Store submission, legal/privacy review, and independent security review are owner tasks.

## Attribution

Turbo Agent is based on DeepSeek Harness (MIT), originally developed by DeepSeek AI. It is not affiliated with, sponsored by, or endorsed by DeepSeek. The original MIT copyright notice and [third-party notices](../../THIRD_PARTY_NOTICES.md) are retained.
