# Turbo Agent token optimizations

English | [中文](optimizations.zh.md)

Turbo Agent is the rebranded DeepSeek Harness fork optimized to cut token usage without lowering task success. This page records each optimization, its config flag, its default state, and its measured impact. The recorded-corpus baseline it compares against is [baseline.md](baseline.md), regenerated deterministically by `pnpm exec tsx scripts/turbo-baseline.ts`.

## How these numbers were measured

No live model benchmark was run for this fork pass: the environment has no provider API key, so live task success and dollar cost are **not claimed anywhere in this document**. What is measured, keylessly and deterministically:

- **Provider buckets on the recorded corpus** (exact): 355 recorded snapshot sessions, 1,011 usage-carrying assistant messages — 678,417 uncached input tokens, 1,073,070 cache-read tokens, 31,836 output tokens, a 61.3% cache-hit rate on recorded traffic. Re-running the baseline script after Phase 3 produces a byte-identical document, as expected for fixed recordings.
- **Heuristic composition** (token-meter fixed estimate): system 17,938, tool schemas 3,573, tool results 96,446, other messages 66,432 estimated tokens across the raw recorded logs. Tool results are the largest recorded input class. The tool-schema figure understates shipped profiles because recorded request headers are fixture-minimal.
- **Synthetic payload measurements** for shaping, dedupe, and lazy loading, using the token meter's own estimator on constructed fixtures (details per feature below). These measure the transformation, not end-to-end task outcomes.
- **Unit/integration suites** per feature (listed with each feature), all passing keylessly, including replay-determinism assertions where surface rewrites occur.

A live A/B (same scripted tasks, real provider, success verifiers, per-route prices) remains future work and is the only way to price savings in currency or prove task-success parity on live traffic.

## Summary

| # | Optimization | Config flag | Shipped default | Measured impact |
|---|---|---|---|---|
| 3.1 | Byte-stable prompt prefix (cache reuse) | — (system-prompt `toolOrder`) | Always (pinned by test) | Sections/tools byte-identical across assemblies; recorded corpus cache-hit rate 61.3% |
| 3.2 | Tool-output shaping (ANSI/progress/dup lines) | spill-policy `stripAnsi`, `collapseDuplicateLines` | On when spill-policy is mounted with a cap (shipped base) | Synthetic noisy fixture: 1,976 → 793 estimated tokens (−59.9%) |
| 3.3 | Repeated-result dedupe in compaction | tool-result-pruner `dedupeRepeatedResults`, `dedupeMinChars` | On in shipped base bundle (plugin default off) | 3 identical 4,000-char results: 12,000 → 4,146 chars kept |
| 3.4 | Lazy tool loading | tool-lazy-loader `defer` | Opt-in (empty list shipped) | 30 synthetic schemas: 3,660 → 94 estimated tokens per request until loaded |
| 3.5 | Model routing | compaction `summarizationProvider/Model`; subagent `agentOptions`; `tool-subagent-cheap` row | Parent route default; cheap row disabled | Route existence verified by tests; per-route price gap is deployment-specific |
| 3.6 | Repeat-call loop break | repeat-tool-reminder `mode: 'block'` | Opt-in (`remind` shipped) | Blocks at highest threshold in tests; no token figure claimed |

## 3.1 Prompt caching

The shipped assembly already had the cache-safe shape: lexicographic tool order (or configured `toolOrder`), append-only system-section admission, and volatile runtime facts (working directory, sandbox/approval policy) kept out of the system prompt as separate user-role snapshots logged only when they change. The clock context is opt-in and time-throttled. Phase 3.1 adds `packages/core/system-prompt/tests/prefix-stability.spec.ts`, which fails if sections, variables, or tool schemas change bytes between assemblies — including when tool providers return schemas in different orders — while runtime context changes underneath. The DeepSeek adapter relies on provider-side automatic prefix caching (no `cache_control` breakpoints are emitted); the pi-ai adapter carries upstream cache-control compatibility. Cache-hit rate is already surfaced in the Web UI (context meter and turn usage panel) and logs through the token-meter projections.

## 3.2 Tool-output truncation and shaping

Already shipped upstream and retained: `spill-policy` caps inline results (`maxInlineTokens: 12500` in the base bundle) keeping ordered head/tail plus a spill file the model can re-read; `read` takes `offset`/`limit` with configured caps; `grep`/`glob` results are retention-capped with truncation signals; persistent shells clip output. Phase 3.2 adds shaping inside spill-policy (`packages/spill/spill-policy/src/shaping.ts`), applied before pricing in both the post-execute and PTC dispatch-log paths: ANSI escape sequences are stripped, carriage-return progress overwrites collapse to the final segment, and runs of identical consecutive short lines collapse behind a `[... N identical lines omitted]` marker. Both passes default on and are independently overridable (`stripAnsi`, `collapseDuplicateLines`); collapsing only applies to lines up to `collapseDuplicateLineMaxLength` (default 60 chars) so long repeated payload lines stay intact for retention to spill, and `read` results are exempt so file text stays exact. On a synthetic fixture (100 ANSI-colored lines, 100 `\r` progress lines, 100 identical lines), estimated tokens fall from 1,976 to 793 (−59.9%). Covered by 37 spill-policy tests including shaping on/off/independent/`read`-exempt cases.

## 3.3 Context compaction

Already shipped upstream and retained: `compaction-basic` triggers at 80% of the routed context window, prunes oversized tool results first via the tool-result pruner (8,192 chars, head 4,096/tail 1,024), then summarizes everything except a verbatim tail (16%), through the shadow-price replacement protocol that keeps replay deterministic. Phase 3.3 adds exact-duplicate elimination to the same pruner pass (`dedupeRepeatedResults`, `dedupeMinChars`): an earlier all-text result identical to a later one is replaced by a one-line stub through the same protocol, keeping only the latest copy verbatim — the repeated-read case. The shipped base bundle enables it. For three identical 4,000-character results, 12,000 characters become 4,146 (the kept original plus two stubs). Compaction still runs in batches at the pressure threshold, not per turn, so it does not reset the cached prefix more often than the existing summarization already does. Covered by pruner and compaction-basic suites (131 compaction-basic tests pass against the new pruner).

## 3.4 Lazy tool and skill loading

Skills already loaded on demand (capped catalog plus a loader tool). MCP servers already supported on-demand loading (`toolLoading: 'on-demand'` with a `load_tools` loader and capped catalog). Phase 3.4 adds the equivalent for shipped built-in tools: the new `tool-lazy-loader` plugin (`packages/guard/tool-lazy-loader`). Tools named in its `defer` config are denied to each new agent at creation via the registry's restriction mechanism, so neither schemas nor guidance sections are sent; `search_tools` discovers them by keyword with capped one-line summaries, and `load_tools` lifts the denial per agent from the next step. Loaded state is per agent and in memory; unloading the plugin or disposing the agent lifts its restrictions. The shipped base bundle mounts it with an empty defer list (inert, zero cost) — a deployment opts in per tool. On a synthetic set of 30 heavyweight schemas, deferring all of them reduces per-request schema cost from 3,660 to 94 estimated tokens (the two loader tools) until the model loads what it needs. Covered by 11 plugin tests including a full search-load-use loop run.

## 3.5 Model routing

Routing seams already existed and are retained: compaction summarization has its own `summarizationProvider`/`summarizationModel` (defaulting to the parent route, which also reuses the parent's cached prefix — routing it elsewhere trades that reuse away, so the shipped default stays parent-route); session titles have a dedicated LLM provider config; subagent children accept deployment `agentOptions` (provider/model/reasoning effort/max tokens) and optional per-call model selection gated by Host settings. Phase 3.5 adds a ready-to-enable cheap delegation row to the base bundle: `tool-subagent-cheap` (disabled as shipped, since its schema would otherwise cost tokens on every request) pinned to a low-effort `agentOptions` route, for search/read/summarize-style child tasks. Enable it in a profile patch with `disabled: false` and restate `agentOptions` for a route the deployment serves. Hard reasoning stays on the parent route; fork children deliberately omit route fields to preserve KV-cache reuse.

## 3.6 Smaller wins

- **Loop break (new):** `repeat-tool-reminder` gains `mode: 'block'`. The shipped default (`remind`) only injects escalating reminders at 3/5/8 repeats; `block` mode turns a repeat at or past the highest threshold into a blocking error result with a `REPEAT_TOOL_CALL` identity. Opt-in because blocking can affect legitimate idempotent polling.
- **Reasoning budgets:** per-route reasoning effort is already selectable per agent, per subagent child (`agentOptions`), and per compaction/title route; no code change was needed.
- **Compact JSON:** both LLM adapters serialize request bodies with plain `JSON.stringify` (no pretty-printing) on the model wire; verified in `llm-deepseek` request serialization. No change needed.
- **Patch-style edits:** `apply_patch` and the str-replace editor already exist as the default file-mutation tools. No change needed.
- **Local prefiltering:** `grep` (ripgrep-backed), `glob`, LSP tools, and opt-in SQLite session search already resolve most lookups without model round trips. No change needed.

## Verification

Keyless suites run for this fork pass (all passing): token-meter (149 with the context-meter client spec), spill-policy (37), tool-result-pruner (13) and compaction-basic (131), tool-lazy-loader (11), tool-subagent (in the base/tool-subagent run, 58), repeat-tool-reminder (26), system-prompt prefix stability (2), base bundle (in the same 58-run), product-telemetry and web-app product-analytics (29). Documentation gates run include translation pairing, model-experience conformance (445 READMEs), markdown link resolution (3,261 files), config/tool catalog regeneration checks, and package-meta validation. Every commit also passed the repository's staged pre-commit lint and pairing hooks.

Not run: a live provider benchmark (no API key in the environment), the full repository build/typecheck gates (local Node 24.15 is below the repository's 24.22.3 floor; CI owns those lanes), and browser snapshot recording (needs a key). `verify-cordis-config` reports one pre-existing failure on an ACP test profile file that is byte-identical at the upstream base commit; it is unrelated to this fork's changes.

## Defaults decision (Phase 9)

The live A/B (Phase 8) could not run in this environment because no provider API key was available, so no opt-in feature earned promotion on live evidence. Defaults therefore stay exactly as shipped: output shaping and compaction dedupe remain enabled in the base bundle on their keyless evidence (deterministic transforms with replay-safe protocols and passing suites), while block mode, the lazy loader's defer list, and the cheap subagent route remain opt-in. Revisit each opt-in only after a live run shows equal-or-better task success with a measurable token or cost reduction.

## Decisions to revisit with live data

- Enable `tool-lazy-loader` defer lists and `subagent_cheap` per deployment once live task mix shows which tools are actually cold.
- Flip `repeat-tool-reminder` to `block` mode only where loop behavior is observed live; reminders remain the safe default.
- Re-measure cache-hit rate per route after any prompt-shape change using the token-meter projections on live sessions, and only then quote savings percentages.
