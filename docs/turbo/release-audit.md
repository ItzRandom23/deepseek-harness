# Turbo Agent release audit

Audited 18 December 2026 on `turbo-agent-work`. This record is based on local evidence. GitHub Actions had been disabled on the fork by GitHub, then accepted runs again after the verification head was pushed. At the last observation those runs were incomplete; Build PR preview and Release (dsh) had failed and Release (vendor) had passed. **No CI lane is claimed green.**

## Verdict

**NOT READY.** Local install, build, typecheck, lint, docs, advisory, SBOM, and gitleaks checks passed in the clean-clone runs recorded in `local-verification.md`. The full coverage gate did not pass, the Windows Store MSIX was not produced, two real-Claude-SDK tests remain unresolved, and several requested phase items are unfinished. The owner placeholders also remain unresolved. Branch protection was not enabled.

## Local evidence

| Area | Evidence |
|---|---|
| Clean-clone install | In `node:24.22.3-bookworm`, `pnpm install --frozen-lockfile` passed in 1m9.5s after the repository was cloned inside the container filesystem. The same command had passed on the Windows bind mount in 10m26.8s. |
| Build | Linux Node 24.22.3: `pnpm run build` passed 10/10 gates in 490.37s, including Host Typert, both compilers and aggregates, both bundles, and the Web build. |
| Typecheck | Linux Node 24.22.3: `pnpm run typecheck` passed 5/5 in 21.61s. Windows Node 26.15.0 re-run after final code edits also passed 5/5. |
| Lint | Linux Node 24.22.3 initially failed on a non-null assertion in `reasoning-effort.ts`; that was a branch defect. It was replaced with optional chaining and the rerun passed with 0 warnings and 0 errors. Windows Node 26.15.0 also passed lint on 8,796 files. |
| Coverage | Linux Node 24.22.3 `pnpm run test:coverage` **failed on all three attempts**. First: 3,331 files passed, 93 failed; 71,292 tests passed, 255 failed, 1 expected fail; 139 messages were 5-second timeouts and 14 reported `sandbox-unavailable`. Second, in a privileged container with bubblewrap: 3,347 files passed, 79 failed; 71,349 tests passed, 220 failed, 1 expected fail; 106 timeout messages, no `sandbox-unavailable`. Third, at the final code head and alone in the privileged container: 3,369 files passed, 57 failed; 71,403 tests passed, 166 failed, 1 expected fail; 66 timeout messages, no `sandbox-unavailable`. None of the 57 failed spec files is changed by this branch. This is not a green gate. |
| Docs | `pnpm run test:docs` passed 22/22 on Windows Node 26.15.0. Linux `pnpm run docs:build` and `verify-doc-site-fragments` passed; 5,824 fragment references resolve. |
| Verify-* sweep | All 83 scripts were started from the root manifest before the last moderate-advisory override batch. After fixing stale generated files and retrying in Linux/alone, 79 pass; the exceptions are recorded below. Full per-command rows are in `local-verification.md`. |
| Pre-existing verify failure | `verify-client-domain-graph` fails on CSS sibling imports in UI files. The same failure occurs in a detached worktree at the upstream base before this branch's changes. |
| Security checks | `pnpm run sbom` passed with 1,868 components. `verify-production-advisories` passed with 0 unaccepted high/critical npm production advisories. Full-history gitleaks scanned 517,955,706 bytes in 5m0s: no leaks found. |
| Production advisories | The npm production audit is down from 70 advisories (2 critical, 33 high, 29 moderate, 6 low) to 0 (0 critical, 0 high, 0 moderate, 0 low). All 70 original rows are classified as fixed in `docs/security/accepted-advisories.md`. On Windows Node 26.15.0 after the final batch: frozen-lockfile install passed, typecheck passed 5/5 in 48.42s, and the advisory gate passed. The affected-package test batch completed 101 of 103 spec files with no failure logged before two long files were stopped. |
| NuGet advisories | `System.Text.Json` was updated from 11.0.0 to 11.0.1 in both CuaProtocol and CuaAnimator. `dotnet list package --vulnerable --include-transitive` reported no vulnerable packages for CuaWindows, CuaProtocol, Protocol.Tests, and CuaAnimator. |
| Startup legacy cleanup | The base bundle now mounts `@turbo-agent/turbo-deepseek-account/legacy-cleanup` immediately after the credentials service. It deletes `deepseek-account-platform/*` records through the credential seam before provider services; it does not log values. Two integration tests pass, including preservation of unrelated API keys and a no-op second load. |
| Legacy cleanup CLI | `pnpm run migrate:legacy-account` remains for offline cleanup. Its four file-format tests passed, including idempotence, missing and corrupt files, and preservation of unrelated records. No OS credential-store provider ships in the fork. |
| Mode enforcement | The `readOnly` tool metadata and plan/Code Review execution guard are present, including the PTC dispatcher check and shell denial. `packages/plan/plan-mode/tests` passed 98 tests; `fs-sandbox.spec.ts` passed 29 including a real escaping symlink. |
| Reasoning effort | Per-preset low/high values, plan-mode `high`, alias/quantile mapping, and restore behavior are implemented. `reasoning-effort.spec.ts` and the integration test passed inside the Linux run. |
| Earlier focus runs | The shipped headless keyless smoke passed on Windows, selecting and running its real `pwsh` tool. Full shipped-preset Plan and Code Review end-to-end coverage was not added. |
| Store builder | `DSH_DESKTOP_STORE_BUILD=1` selects the AppX target and the real frozen Store identity, with 35 AppX assets and `runFullTrust` declared. The builder config was not validated in a produced MSIX. Developer Mode is enabled on this host; the symlink privilege is not granted. |
| Store result | The build passed 11/11 build gates, native helpers, and runtime preparation, then failed in `prepare:dsh` with `EPERM` when pnpm created its project junction. Node 24.22.3 and Node 26.15.0 reproduced it. Local-only attempts to bypass that registry link instead reached a second `EPERM` opening pnpm's temporary lockfile; those edits were reverted and never committed. No MSIX exists, so PFN, signing, install, launch, first-run provider setup, shell, deep link, uninstall, and WACK were not verified. |
| Actions | GitHub had disabled Actions on the fork. After the verification head was pushed, runs were accepted again. Last observation: Build PR preview failed; Release (dsh) failed; Release (vendor) passed; E2E and plugin-compat skipped; CI and Node Addon queued; CI Python, CI Windows, and Security still in progress. No result was available for the remaining lanes when this record was written. GitHub Support is being contacted by the owner. |

## Blockers: agent can fix

1. **Coverage is red.** The three Linux runs failed 255, 220, then 166 tests. The third ran alone at the final head and had no sandbox-unavailable result, but still had 66 timeout messages, and none of its 57 failed spec files is changed by this branch. Those remaining failures still need classification against the upstream base; the changed-area tests passed, but that does not make the coverage gate green.
2. **Windows Store build stops before MSIX.** `prepare:dsh` cannot create pnpm's project junction or, after a local-only bypass attempt, open its temporary lockfile on this host. The real certificate subject is `CN=012BB390-D5CA-4AFD-958F-C33F547A48BB`; no certificate was committed and no package was uploaded.
3. **Two real-Claude-SDK tests fail.** `packages/subagent/subagent-claude-code/tests/real-product.spec.ts` still reports missing `max-turns.txt` and `bypass.txt` files on Windows. The cause has not been established against the prior lockfile.
4. **Requested phase extras are incomplete.** The shipped-preset Plan/Code Review e2e test, the secondary security tests, and the final brand sweep were not completed. Store workflow files remain untested. The moderate-advisory reductions are now at 0 production advisories, but the affected-package test batch did not finish its last two files.
5. **Argument-only verify commands.** `verify-compiler-parity` and `verify-v3-event-vocabulary` require their documented arguments and are not green/red results when run bare. `verify-tool-catalog` and `verify-doc-site-fragments` passed in Linux after their required preparation.

## Blockers: needs the owner

1. **GitHub Actions and the Support case.** GitHub disabled Actions on the fork; the owner is contacting GitHub Support. Runs were accepted again after the verification head was pushed, but Build PR preview and Release (dsh) failed and the remaining lanes had no result when this record was written. Branch protection must stay off until a green required check set exists. Do not add the fork-broken governance workflows as required checks.
2. **Product placeholders.** `turbo.config.json` still has unresolved `feedbackFormUrl`, `supportEmail`, and `privacyPolicyUrl`. `verify-turbo-config` exits 1 until the owner supplies real values. Never invent them.
3. **Store submission.** After the local build and test blockers are resolved, the owner must submit the listing; this agent must not submit to Partner Center or publish packages, tags, or releases.
4. **Legal/privacy and support content.** The owner must confirm support contact, privacy policy URL, and any certification test-provider arrangements.

## Decisions

- The startup cleanup is a normal base-bundle plugin, ordered before provider services. The legacy CLI remains documented for offline cleanup.
- Node-tar was upgraded to 8 for both package consumers, with source and tests updated; the workspace override remains as the enforcement point.
- System.Text.Json is pinned to 11.0.1 in both C# projects and lockfiles.
- No branch protection change was made.
