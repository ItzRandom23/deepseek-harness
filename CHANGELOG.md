# Changelog

English | [中文](CHANGELOG.zh.md)

## Turbo Agent 0.3.0-turbo.1 (first Turbo Agent release, unreleased)

First Turbo Agent release. Turbo Agent is an independent fork of DeepSeek Harness (MIT), based at the upstream fork-point commit. It is not affiliated with, sponsored by, or endorsed by DeepSeek. The original MIT copyright notice is retained unchanged in `LICENSE`, with a fork copyright line added. Package manifests still carry version `0.3.0-rc.1`; the `0.3.0-turbo.1` version has not yet been stamped, and nothing has been published.

### Added

- New `guard/tool-lazy-loader` plugin: tools named in its defer configuration are denied to each new agent at creation, so their schemas stay out of requests until the model discovers them with `search_tools` and loads them with `load_tools`. Empty defer (the shipped base-bundle default) leaves it inert.
- Opt-in cheap subagent route in the base bundle: a disabled `tool-subagent-cheap` delegation row pinned to a low-effort route (`deepseek-official/deepseek-flash/low` as shipped), enabled per deployment via profile patch.
- Optional `block` mode for `repeat-tool-reminder`: at the highest threshold a repeated tool call becomes a blocking decision (`REPEAT_TOOL_CALL`) instead of only a reminder; default remains `remind`.
- Tool-result deduplication in compaction: earlier all-text results identical to a later one are replaced by a one-line stub during compaction; the latest copy stays verbatim. Enabled in the shipped base bundle; plugin default off (`dedupeRepeatedResults` / `dedupeMinChars`).
- Keyless token baseline: `scripts/turbo-baseline.ts` folds the recorded snapshot sessions into `docs/turbo/baseline.md` (deterministic, no live model calls).
- `turbo_agent` Python shim package alongside the retained `deepseek_harness` implementation module.
- Regression test pinning byte-stable system-prompt/tool-schema prefixes across assemblies and registration orders.
- No-data-loss home fallback: with no explicit or `TURBO_HOME`/`DSH_HOME` home configured, an existing `~/.dsh` directory is honored when `~/.turbo` does not exist yet.

### Changed

- Rebrand DeepSeek Harness to Turbo Agent: npm scope `@deepseek-ai/dsh-*` to `@turbo-agent/turbo-*`, CLI bin `dsh` to `turbo-agent` (short alias `tbagent`), user-visible branding, docs, website, favicons/wordmark/desktop icons, and default home `~/.turbo` with `$TURBO_HOME` primary and `$DSH_HOME` honored as legacy.
- Spill policy shapes text tool results before pricing: ANSI escapes and carriage-return progress updates are stripped and runs of identical consecutive short lines collapse behind a marker, bounded by `collapseDuplicateLineMaxLength` (default 60) so long repeated payload lines stay intact for retention; enabled by default (`stripAnsi` / `collapseDuplicateLines`, overridable in `cordis.yml`); file-read results keep exact text.
- Token meter: `contextBreakdown` now reports `toolResultTokens` separately (projection state version 8), the context meter shows a tool-results row, and `TokenMeterConfig.enabled` (default `true`) can switch projection publication off.
- `ui-brand-official` rewritten for the post-rebrand package (sidebar artwork only).
- Agent modes renamed and reduced from five to three: **Forge** (was Standard; absorbs Creator's plugin/preset-creation flow), **Converse** (was Chat; gains a persistent shell and image reading from Minimal), and **Batch** (was PTC). Minimal and Creator presets are hidden from the picker but remain resolvable for sessions recorded under them; preset ids (`standard`/`chat`/`ptc`) are unchanged so existing sessions keep composing.
- First-run model setup guidance: the Models page explains the next step while no provider can serve yet, the custom-provider form offers OpenRouter/Ollama/LM Studio endpoint presets, and the composer model picker directs users to Settings → Models when no model is configured.
- Official Turbo Agent logo (neon hexagonal loop on black) replaces the placeholder tile across desktop app icons, Web install icons and favicons, the tray icon, and the sidebar brand mark. The 1024px raster master lives in `assets/branding-source/` and is embedded by the desktop tile SVG the icon pipeline crops.
- Security & privacy group in General settings: live connection state with loopback scope, the Session-log upload toggle state (off by default), and a one-click redacted diagnostics download (whitelisted facts only — no keys, tokens, setting values, or session content).
- Provider connection test in the Models editor: interrogates the endpoint exactly as the form shows it (including an unsaved key) and reports latency and model count, or the refusal message — without changing the drafted model list.
- Approval command previews are structured: the requested working directory is shown explicitly and conservative risk hints (destructive flags, download-and-run pipes, privilege escalation) appear as warning chips beside the command. Hints are presentation-only and never decide permission.
- Redacted session exports: the session header menu gains “Copy Markdown (secrets redacted)” and “Download session log (secrets redacted)” actions. Both Host routes accept `?redact=true`, scrubbing known key prefixes, JWTs, authorization/bearer values, URL passwords, and `key = value` assignments to `[REDACTED]` (quoting preserved so JSONL stays parseable). Attachments are not scrubbed.
- Estimated session cost in the model menu: pi-ai catalog pricing (USD per million tokens) now surfaces through the model catalog, and the composer model menu shows the session's estimated cost from cumulative usage at current-model rates. Models without declared rates (including the DeepSeek route) show no estimate.
- Batch suggestion: on the new-session screen, a bulk-shaped draft (quantified collections, globs, per-item phrasing) on the default preset offers a one-click switch to Batch mode via the preset notice, when Batch is offered. Dismissing it keeps it away for that screen.
- Curated preset packs: **Code Review** (read-only fs, reports bugs and test gaps with file/line references), **Docs Writer** (documentation-focused editing), and **Log Analyst** (Batch pipeline tuned for log aggregation) join Forge/Converse/Batch in the preset picker.
- About group in General settings: independence attribution and links to source, MIT license, third-party notices, and changelog.
- Context meter panel shows the cache-hit share of input tokens from cumulative session usage, so prompt-cache savings are visible alongside occupancy.
- Provider-billed session cost: pi-ai routes that report actuals (e.g. OpenRouter) now accumulate billed USD in the usage projection (state v3), and the model menu shows the billed total instead of the catalog estimate when present.
- `verify-cordis-config` now resolves symlinked configs and their Windows materialized stubs to targets; the last Windows-only gate failure is fixed (458 configs pass locally).
- Corrected the Web UI, DeepSeek chat import, network proxy, public deployment, and desktop uninstall guides to name Turbo Agent, use the `turbo-agent` command, and describe the current `~/.turbo` home with legacy `~/.dsh` fallback (import continuation no longer presents DeepSeek sign-in as a model prerequisite).
- Plugin market surface renamed to Turbo Agent: Discover status and compatibility strings in all eight UI languages, its package README, and the GitHub-review, MCP-memory, plugin-market, and publish guides now use the `turbo-agent` command and current home names (manifest keys such as `engines.dsh` and retained identifiers such as `dsh-base` unchanged).
- Python SDK runtime wheel now also installs a `turbo-agent` console command beside the retained `dsh` alias (same launcher; its missing-home diagnostic names the invoked command); the SDK references and Python SDK guide use the new primary name.

### Fixed

- Agent teamwork off now stops new agents: with the Agent Teams service mounted, the `subagent`, `subagent_fork`, `workflow`, and external delegation tools are withheld from the model's tool list while the Session's tree has teamwork off, their delegation guidance is dropped, and a direct call is refused with the `TEAMWORK_REQUIRED` error. Agents that already run stay reachable through the control tools, and a composition without the Agent Teams service keeps standalone delegation.
- Desktop onboarding no longer treats the optional DeepSeek account route (`account/getState`) as required, so the shipped profile reaches its welcome window with no account. The Desktop Host also ships `remote-config` disabled, removing the hard-coded `harness.deepseek.com` configuration request before any provider is configured.

### Removed

- Legacy DeepSeek account data: new builds delete stored `deepseek-account-platform/*` grants and device records automatically at startup before provider services mount. API keys, unrelated credential records, settings, and chat history are kept. `pnpm run migrate:legacy-account` remains available for an offline pre-launch cleanup. A missing file is a no-op; malformed YAML is left untouched and reported without printing values. The fork ships no OS credential-store provider, so there is no OS vault entry to delete; the migration is safe to rerun.
- Shipped telemetry endpoints: session telemetry now defaults to `DISABLED` with no endpoint in the base bundle, desktop product analytics requires `DSH_PRODUCT_ANALYTICS_OTLP_URL`, the product-telemetry-otel endpoint/channel defaults no longer point at DeepSeek infrastructure, and the DeepSeek session-log contributor ships disabled in the base bundle. Nothing phones home without explicit opt-in.
- DeepSeek whale renderer, its DeepSeek-sourced frame atlas, and the remaining DeepSeek homepage imagery from the shipped brand package.

### Known issues

- Bilingual pairing records repo-wide are stale since the rebrand for pairs not touched since; touched pairs are re-recorded per commit. See `docs/turbo/known-issues.md`.
- Recorded snapshot expectations at the base commit still contain the pre-rebrand "powered by DeepSeek Harness" system prompt; snapshots need re-recording (source text is already Turbo Agent). The `snapshots/web/creator-persona/` replay fixture is one such case and also diverges on Windows (shell sections, locally installed skills); re-record it on a clean POSIX checkout.
- The desktop About dialog shows only name and version; Web surfaces attribution and links in Settings → General → About, but the full notices text is linked rather than embedded.
- Some user-visible copy still uses the old name (`dsh` in parts of CLI help display text, desktop locale strings, and internal docs prose); functional identifiers (`@deepseek-ai/cordis`, `deepseek-official` routes, `DEEPSEEK_API_KEY`, `DSH_*` env vars) are deliberately retained.
- Verification for this release range was keyless: no live provider success or cost is claimed. See `docs/turbo/optimizations.md`.
