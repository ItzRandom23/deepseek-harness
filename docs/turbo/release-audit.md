# Turbo Agent release audit

Audited 17 December 2026 on `turbo-agent-work`. This record is a snapshot; rerun the listed checks at the release commit.

## Verdict

**NOT READY.** Three product-config placeholders remain, the latest CI runs are not green, the live benchmark was not run, the Windows Store package was not built or certified, and the mode-enforcement requirement is not met. Several of these are owner actions; the rest are engineering blockers. Vector logos, Store tile assets, and the reserved Store identity are present.

## Done with evidence

| Area | Evidence |
|---|---|
| MIT attribution | `LICENSE` retains the original DeepSeek copyright line and the fork line; README and About credit DeepSeek Harness (MIT) and state no affiliation or endorsement. |
| CI runner unblock | `ci.yml`, `ci-windows.yml`, and `plugin-compat.yml` now default to `ubuntu-24.04` / `windows-2025` and accept `DSH_CI_LINUX_RUNNER` / `DSH_CI_WINDOWS_RUNNER` overrides. `scripts/ci-workflow.spec.ts`: 95 tests passed. |
| Node lanes | `.nvmrc` and `.node-version` pin 24.22.3; the existing compatibility matrix keeps 24.22.3 and Node 26 lanes. |
| Static fixes | `constraints`, `verify-typed-errors`, `verify-no-unknown-casts`, `verify-no-nested-ternary`, `verify-plugin-entry-exports`, `verify-package-paths`, catalog freshness, and `verify-cordis-config` (491 files) passed after the static-gate repairs. `duplication`: 0 clones. |
| Typecheck | `pnpm run typecheck`: 5/5 gates passed on the audited tree. |
| Docs gates | `pnpm run test:docs`: 22/22 gates passed after the final documentation cleanup. |
| No default account/provider | Shipped base/web bundles disable DeepSeek account, DeepSeek auth, DeepSeek API-key/account model routes, DeepSeek web-search defaults, account UI/notifications, chat import, old in-app feedback, and desktop product analytics by default. `packages/bundle/base/tests/base.spec.ts` and `web-app.spec.ts` passed. |
| Feedback | About row reads the single `turbo.config.json` value, accepts only an HTTPS URL and opens it externally with `noopener noreferrer`; it attaches nothing. `product-links.client.spec.ts` passed. |
| Build-time provider config | Root `turbo.config.json` holds feedback, support, privacy, and the owner-supplied Store identity (`IRInteractiveStudios.TurboAgent`, Publisher `CN=012BB390-D5CA-4AFD-958F-C33F547A48BB`, product ID `9MXRJ813SVRH`). The feedback URL, support email, and privacy URL placeholders remain. `scripts/gen-product-config.mjs` copies the feedback value into the client bundle; `build:artifacts` passed 8/8 after the browser import was changed to this generated source. |
| Config gate | `pnpm run verify-turbo-config` exits 1 naming the three remaining product values; it will pass only after the owner fills `turbo.config.json`. `pnpm run verify-product-config-sync` checks the generated client value. |
| Logo vectors and exports | Added `assets/branding-source/logo.svg` (116-path color trace), `logo-mono.svg`, 68 PNG exports for icon/favicon/tray/Windows Store/social sizes (33 core plus 35 AppX scale and targetsize assets), and a 16/24/32px light/dark contact sheet. `python scripts/render-brand-variants.py` reproduces the PNG exports. |
| Store tile assets | Added 35 AppX tile images (`StoreLogo`, `Square44x44Logo`, `Square150x150Logo`, `Wide310x150Logo`, `SplashScreen`, their scale variants, and `Square44x44Logo.targetsize-16/24/32/48/256`) under `apps/desktop/build/appx`; they are not yet wired into an MSIX manifest or package. |
| Security documents | Added `SECURITY.md`, `docs/security/threat-model.md`, `CODE_OF_CONDUCT.md`, `CODEOWNERS`, `CITATION.cff`, and draft `PRIVACY_POLICY.md`. |
| Secret scan | `gitleaks detect --source . --redact --log-opts=--all --config .gitleaks.toml`: no leaks found across 20,763 commits after allowing only reviewed fixtures/history hashes. |
| Security CI | Added `.github/workflows/security.yml`: gitleaks full history, CodeQL, CycloneDX SBOM generation/upload, and an advisory dependency-audit report. |
| SBOM | `pnpm run sbom` produced CycloneDX 1.6 with 1,865 components at `.artifacts/sbom.cdx.json`. |
| Currency and design docs | Added `docs/turbo/decisions.md`, `agent-modes.md`, `microsoft-store.md`, `store-listing/README.md`, `live-results.md`, and an English-only corrected playbook copy. |
| Conservative optimization defaults | Base bundle now sets `stripAnsi: false`, `collapseDuplicateLines: false`, and `dedupeRepeatedResults: false`; live-results records that no provider key was available. |
| Opt-in feature tests | Account UI, account notifications, and product analytics are off in the shipped composition. Their package tests now use an explicit `webAppWithAccount` roster or assert the disabled default; the seven affected test files passed (152 tests). `verify-product-use` passes with the seven disabled packages declared optional in `scripts/product-package-policy.ts`. |
| Web snapshot helper | The Web test `openSettings` helper now uses the always-present Settings sidebar trigger, falling back to the account menu only for opt-in fixtures. The previously failing live tests in `client-plugin-live.e2e.ts` pass (the final one passed in a focused rerun). |
| Tool execution enforcement | `ToolDefinition` now carries `readOnly`; file reads/image reads, glob/grep, web fetch/search, questions, skill loading, read-only job/goal/schedule/MCP queries, and runtime inspection are marked read-only. Plan mode installs a `ctx.tools.guard`: every unmarked tool is denied at execution while plan is selected/committed, and a preset with plan-mode `readOnly: true` (Code Review) is always read-only. Shell is blocked entirely; `run_code` is a guarded dispatcher. Reads, writes, shell, plugin/MCP names, relative/absolute paths, and PTC-dispatched writes are covered by focused tests (93 plan-mode tests pass). |
| Product defaults guard | Added `packages/bundle/base/tests/product-defaults.spec.ts`: it loads the shipped base and web-app patches and fails if account/auth/provider/model rows are enabled, if a default provider/model or DeepSeek endpoint appears, if telemetry/log upload/product analytics are enabled, or if the generated feedback URL differs from `turbo.config.json` (4 tests pass). |
| Browser snapshot fixes | Built-bin tests opt into the DeepSeek auth/provider rows in test-only patches; worker `alwaysBundle` filters cover `@turbo-agent`; the launcher help snapshot and stale `dsh` assertions were refreshed. Full `built-bin.e2e.ts`: 39 passed, 1 skipped. Built migration worker and headless keyless smoke pass. |
| Build and static verification | On the build-fix push, the CI `static`, `build`, Node 24.22.3 compatibility, Node 26, alternate typecheck, benchmarks shard 2/2, Build PR preview, Release (dsh), and Release (vendor) jobs passed. The lint job found one generated-file quote error, fixed in the following push; the later run is pending. |

## Blockers

1. **Unresolved product configuration.** `turbo.config.json` still has `<FEEDBACK_FORM_URL>`, `<SUPPORT_EMAIL>`, and `<PRIVACY_POLICY_URL>`. The Store identity is resolved. The final audit must remain NOT READY until the owner fills the three placeholders.
2. **CI is not green.** On the latest push, CI static, build, Node 24.22.3, Node 26, lint, alternate typecheck, benchmarks shard 1/2, coverage shard 2/2, publisher-isolated Linux, and the release lanes passed. Web snapshots, snapshot artifacts, benchmark shard 2/2, and possibly coverage shard 1/2 remained red or in progress. The Web snapshot helper now opens Settings without the removed account menu. Fork-unusable `Issue policy`, all three `Policy` workflows, `weighted-approval`, and `weighted-approval-machine` are disabled at GitHub and recorded in `decisions.md`; they are not required checks. Do not claim a lane passed unless its run URL says so.
3. **Live A/B was skipped.** No provider API key was present. Shaping/dedupe are opt-in; no live success or cost claim is made.
4. **Agent-mode work is incomplete.** Plan mode and Code Review now enforce read-only at the tool-execution guard and the 93 plan-mode tests pass. Per-mode default reasoning effort is still absent, and tests against a real filesystem symlink plus a full shipped preset composition remain to be added. See [agent-modes.md](agent-modes.md).
5. **Windows Store package absent.** No MSIX manifest, `.msixupload`, WACK run, clean-VM install/update/uninstall evidence, Store screenshots, or certification submission exists. The Windows SDK now on this machine has `makeappx.exe` and WACK's `appcert.exe`; that tooling has not been run. The Store build must disable the in-app updater.
6. **Store manifest icon wiring is not done.** The vector masters, exports, and small-size contact sheet exist, but no MSIX manifest references the Store tiles and the existing desktop/Web app-icon pipeline still embeds the raster master. The owner should eyeball `assets/branding-source/brand-preview-16-32-light-dark.png` before packaging.
7. **Security/supply-chain work incomplete.** `pnpm audit --prod --audit-level high` reports 70 vulnerabilities (33 high, 2 critical) and the full audit reports 124. The advisory audit lane makes the backlog visible but does not block CI; dependency remediation is still required. SBOM and signing/build attestations for releases are not wired to a release process.
8. **Stored legacy account grants are not migrated.** Account services and UI are disabled, but existing `deepseek-account-platform` credential records in an old `.credentials.yaml` are not purged by a tested migration.
9. **Brand sweep not rerun.** Internal `dsh-*` identifiers and some fixture/doc strings remain; the final categorized naming sweep has not been executed after the product changes.
10. **Branch protection and final repository metadata** are not finalized; only enable protection after the required CI lanes are green.

## Rollback

Not applicable for the first release. The first stable promotion must be gated on a rollback drill in the beta channel.

## Owner steps (beginner order)

1. Edit `turbo.config.json` and replace the three remaining placeholders with the real feedback form URL, support email, and hosted privacy-policy URL. The Store identity is already filled from the reserved Partner Center values; change it only if Partner Center shows different values.
2. Host `PRIVACY_POLICY.md` at the URL you put in the config. Decide whether to give certification testers a limited disposable model key; never put a real personal key in a file or screenshot.
3. In this repository, set a dedicated key only in your local environment if you want the live A/B run: do not paste it into chat. Then write the task set/acceptance rule before running.
4. Ask the maintainer (or do it yourself) to rerun and green CI, finish plan/Code Review enforcement and per-mode reasoning effort, create the SVG/mono logos and Store tiles, build/wack-test the MSIX in a clean Windows VM, and complete the security backlog.
5. Manually submit the Store listing only after the final audit is READY; this agent must not publish packages/tags or submit to Partner Center.

## Evidence note

Earlier CI logs are in the session's temporary `turbo-ci-logs` folder, not in the repository. The exact CI run URLs are on the fork's Actions page. This audit intentionally records failures rather than marking them passed.
