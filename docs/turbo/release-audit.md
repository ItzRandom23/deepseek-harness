# Turbo Agent release audit

Audited 18 December 2026 on `turbo-agent-work`. This record is a snapshot; rerun the listed checks at the release commit.

## Verdict

**NOT READY.** The owner product placeholders are unresolved, CI has no run for the latest head, the Store MSIX was not produced, and two Windows real-Claude-SDK tests failed after the dependency upgrade. The live benchmark was skipped. Mode enforcement, reasoning-effort defaults, the legacy credential migration, and the production high/critical advisory backlog are implemented and tested as described below.

## Done with evidence

| Area | Evidence |
|---|---|
| MIT attribution | `LICENSE` retains the original DeepSeek copyright line and the fork line; README and About credit DeepSeek Harness (MIT) and state no affiliation or endorsement. |
| CI runner defaults | `ci.yml`, `ci-windows.yml`, and `plugin-compat.yml` default to `ubuntu-24.04` / `windows-2025` and accept `DSH_CI_LINUX_RUNNER` / `DSH_CI_WINDOWS_RUNNER` overrides. |
| Node lanes | `.nvmrc` and `.node-version` pin 24.22.3; the compatibility matrix keeps 24.22.3 and Node 26 lanes. |
| Typecheck and docs | After the dependency and mode work, `pnpm run typecheck` passed 5/5 and `pnpm run test:docs` passed 22/22. |
| No default account or provider | `packages/bundle/base/tests/product-defaults.spec.ts` loads the shipped base and web-app patches and fails if account/auth/provider/model rows or DeepSeek endpoints are enabled, if telemetry/log upload/product analytics are on, or if the generated feedback URL differs from `turbo.config.json`. Four tests pass. |
| Feedback | About reads the single `turbo.config.json` value, accepts only an absolute HTTPS URL, and opens it externally with `noopener noreferrer`. `product-defaults.spec.ts` covers config-to-generated-module agreement; `product-links.client.spec.ts` covers URL validation. |
| Product config | `turbo.config.json` holds the real Owner-supplied Store identity (`IRInteractiveStudios.TurboAgent`, Publisher `CN=012BB390-D5CA-4AFD-958F-C33F547A48BB`, display name `IR Interactive Studios`, product ID `9MXRJ813SVRH`). The feedback form URL, support email, and privacy URL remain placeholders. `pnpm run verify-turbo-config` exits 1 naming those three values. |
| Logo vectors and exports | `assets/branding-source/logo.svg`, `logo-mono.svg`, 68 PNG exports (33 core plus 35 AppX scale/targetsize assets), and the light/dark contact sheet are present. `python scripts/render-brand-variants.py` reproduces them. |
| Frozen Store assets | The 35 AppX assets are in `apps/desktop/build/appx`: five base names, five scale steps per tile, and `Square44x44Logo.targetsize-16/24/32/48/256`. They are not yet exercised by a built MSIX. |
| Mode read-only enforcement | `ToolDefinition` carries optional `readOnly`; read-only built-ins include file/image reads, glob/grep, web fetch/search, user questions, skill loading, read-only job/goal/schedule/MCP queries, and runtime inspection. Plan mode installs `ctx.tools.guard`: non-readOnly tools are denied at execution; Code Review sets `plan-mode.readOnly: true`. Shell is blocked entirely; `run_code` is a guarded dispatcher. |
| Mode tests | `packages/plan/plan-mode/tests`: 98 tests pass, including write/shell/plugin/MCP/path/PTC-denial checks, Code Review mode, real PTC exit, and the plan raise/restore behavior of reasoning effort. `packages/fs/fs-sandbox/tests/fs-sandbox.spec.ts`: 29 tests pass, including a real workspace symlink to outside that cannot be written in read-only mode. |
| Windows shell verification | On this Windows x64 machine, `apps/cli/tests/profiles/headless/tests/keyless-smoke.e2e.ts` passed: the shipped headless profile selects its `pwsh` tool and runs it through the production shell path. The guard tests explicitly cover the `pwsh` tool name in plan mode and Code Review. |
| Reasoning-effort defaults | `PlanModeConfig` has optional `reasoningEffort` and `planReasoningEffort`. Shipped presets: standard/ptc/docs-writer/cordis `low`; code-review/log-analyst `high`; plan mode defaults to `high`; chat/minimal configure none. Exact adapter ids and names win, aliases (`minimal`, `max`, `deep`) map canonical levels, ordered numeric scales use documented order, and missing/unknown metadata keeps the provider default without failing the turn. Pure tests in `reasoning-effort.spec.ts` and the integration raise/restore test pass. |
| Legacy account credential cleanup | `pnpm run migrate:legacy-account` uses `scripts/migrate-legacy-account-credentials.ts` to delete `deepseek-account-platform/*` records from `$TURBO_HOME/.credentials.yaml`, preserving API keys, unrelated records, settings, and chat history. It is idempotent, reports missing files as no-ops, and leaves corrupt YAML untouched without logging values. `scripts/migrate-legacy-account-credentials.spec.ts`: 4 tests pass. `CHANGELOG.md` and `CHANGELOG.zh.md` document the upgrade command. The fork ships only a file-backed credentials provider; no OS credential-store provider exists to clean. |
| Production high/critical advisories | `pnpm audit --prod --json` went from 70 advisories (2 critical, 33 high, 29 moderate, 6 low) to 25 (0 critical, 0 high, 20 moderate, 5 low) through `pnpm-workspace.yaml` overrides for cross-spawn, vite, @modelcontextprotocol/sdk/server, body-parser, happy-dom, tar, and ws. `docs/security/accepted-advisories.md` classifies all 70 rows by exposure and status. `docs/security/accepted-advisories.json` accepts no high/critical entries. |
| Advisory CI policy | `scripts/verify-production-advisories.mjs` fails CI on any high or critical production advisory whose package+GHSA pair is not in `docs/security/accepted-advisories.json`. The Security workflow now calls `pnpm run verify-production-advisories`; it passed on the current tree with zero blocking advisories. |
| Tar v8 compatibility | The tar override required source updates: `upstream-skills` and the plugin-market generator now use tar 8 `list({ input, onEntry })` and await `entry.bytes()`. The affected suites passed 1,613 tests, 1 skipped, with 2 unresolved Windows real-Claude-SDK failures (below). |
| Security documents and CI | Added `SECURITY.md`, threat model, code of conduct, code owners, citation, privacy draft, gitleaks config, SBOM generation, and Security workflow jobs for gitleaks, CodeQL, SBOM, and dependency audit. Full-history gitleaks was clean at 20,763 commits. SBOM produced 1,865 components. |
| Optimizations | Base bundle sets `stripAnsi: false`, `collapseDuplicateLines: false`, and `dedupeRepeatedResults: false`. `live-results.md` records that no provider key was available. |
| Browser snapshots | Built-bin tests opt into the DeepSeek auth/provider rows in test-only patches; worker `alwaysBundle` filters cover `@turbo-agent`; the launcher help snapshot and stale `dsh` assertions were refreshed. Full `built-bin.e2e.ts`: 39 passed, 1 skipped. The migration worker and headless keyless smoke pass. |
| Governance workflows | At the GitHub repository level, `Issue policy`, three `Policy` workflows, `weighted-approval`, and `weighted-approval-machine` are disabled manually. The decision is recorded in `decisions.md`; they are not required checks. |

## Blockers

1. **Unresolved product placeholders.** `turbo.config.json` still has `<FEEDBACK_FORM_URL>`, `<SUPPORT_EMAIL>`, and `<PRIVACY_POLICY_URL>`. `pnpm run verify-turbo-config` exits 1 until the owner fills them.
2. **CI not green on the latest head.** Pushes after the previous head produced no GitHub Actions runs; the last completed CI on that earlier head failed, including static, both coverage shards, benchmark shard 2/2, snapshot artifacts, and both Web snapshot shards. No workflow run exists for the current head, so no lane is claimed green and branch protection is not enabled. The fork-broken governance workflows are not required checks.
3. **Windows real-Claude-SDK regression.** After the dependency override batch, 2 tests in `packages/subagent/subagent-claude-code/tests/real-product.spec.ts` fail because the fixture does not create the expected output files. The other 1,613 tests in the affected suites passed. The failure has not been root-caused against the prior lockfile.
4. **Store MSIX build blocked.** `DSH_DESKTOP_STORE_BUILD=1` was added to the Electron Builder factory for an unsigned Windows AppX with the real identity, package assets, `runFullTrust`, and protocol metadata. The build advanced through the full workspace, native helpers (after locally installing .NET 10), Office checks, and `prepare-runtime`, then failed in `prepare:dsh` with `EPERM` creating a pnpm project junction. No `.msix` was produced, so the PFN, certificate signature, install, launch, first-run provider setup, shell tool, deep-link, uninstall, and WACK checks were not run. The temporary certificate is in the current-user certificate store and was not committed; no package was uploaded.
5. **Stale UI/docs paths remain.** The Store icon pipeline and AppX manifest output were not observed in a built package. The final brand/naming sweep and some inherited CI snapshot expectations remain unresolved.
6. **New .NET advisory surface.** The Windows helper restore reported two high-severity NuGet advisories for `System.Text.Json` 11.0.0. These are outside the npm production audit and are unfixed.
7. **Live benchmark skipped.** No provider key was present; no live success or cost claim is made.
8. **Branch protection and repository metadata** remain pending until required lanes are green.

## Rollback

Not applicable for the first release. The first stable promotion must be gated on a rollback drill in the beta channel.

## Owner steps

1. Fill the three remaining placeholders in `turbo.config.json`, then host `PRIVACY_POLICY.md` at the resolved URL and decide whether certification testers get a disposable test provider key. Never commit a real key.
2. Re-enable CI or dispatch it for the current head, confirm all required lanes green, then enable branch protection without adding the disabled fork-only workflows.
3. Resolve the two Windows real-Claude-SDK test failures and the Store build `EPERM` junction blocker, then build the unsigned TEST-ONLY MSIX, inspect the PFN, sign with a temporary Publisher-matching certificate, and run WACK plus install/launch/provider/shell/deep-link/uninstall checks in a disposable environment.
4. Re-run `pnpm audit --prod`, the advisory gate, gitleaks, SBOM, typecheck, docs gates, and the Store/build checks at the release commit. Keep the verdict NOT READY unless all rows have fresh evidence.
5. Submit the Store listing manually only after a READY audit; this agent must not publish packages, tags, releases, or Partner Center submissions.
