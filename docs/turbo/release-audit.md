# Turbo Agent release audit

Audited 17 December 2026 on `turbo-agent-work`. This record is a snapshot; rerun the listed checks at the release commit.

## Verdict

**NOT READY.** Product-config placeholders are unresolved, the last completed CI runs are not green, the live benchmark was not run, the Windows Store package was not built or certified, logo vector masters and several tests are still missing, and the mode-enforcement requirement is not met. Several of these are owner actions; the rest are engineering blockers.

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
| Build-time provider config | Root `turbo.config.json` holds feedback, support, privacy, and Store identity values; unresolved angle-bracket placeholders remain deliberately visible. |
| Config gate | `pnpm run verify-turbo-config` exits 1 naming the six unresolved product/Store values; it will pass only after the owner fills `turbo.config.json`. |
| Logo vectors and exports | Added `assets/branding-source/logo.svg` (116-path color trace), `logo-mono.svg`, 33 PNG exports for icon/favicon/tray/Windows Store/social sizes, and a 16/24/32px light/dark contact sheet. `python scripts/render-brand-variants.py` reproduces the PNG exports. |
| Security documents | Added `SECURITY.md`, `docs/security/threat-model.md`, `CODE_OF_CONDUCT.md`, `CODEOWNERS`, `CITATION.cff`, and draft `PRIVACY_POLICY.md`. |
| Secret scan | `gitleaks detect --source . --redact --log-opts=--all --config .gitleaks.toml`: no leaks found across 20,763 commits after allowing only reviewed fixtures/history hashes. |
| Security CI | Added `.github/workflows/security.yml`: gitleaks full history, CodeQL, CycloneDX SBOM generation/upload, and an advisory dependency-audit report. |
| SBOM | `pnpm run sbom` produced CycloneDX 1.6 with 1,865 components at `.artifacts/sbom.cdx.json`. |
| Currency and design docs | Added `docs/turbo/decisions.md`, `agent-modes.md`, `microsoft-store.md`, `store-listing/README.md`, `live-results.md`, and an English-only corrected playbook copy. |
| Conservative optimization defaults | Base bundle now sets `stripAnsi: false`, `collapseDuplicateLines: false`, and `dedupeRepeatedResults: false`; live-results records that no provider key was available. |

## Blockers

1. **Unresolved product configuration.** `turbo.config.json` still has `<FEEDBACK_FORM_URL>`, `<SUPPORT_EMAIL>`, `<PRIVACY_POLICY_URL>`, and all three Store identity placeholders. The final audit must remain NOT READY until the owner replaces them.
2. **CI is not green.** On the last completed push, CI coverage, web snapshots, static/lint, Windows build, Python smoke, Node Addon, release, and PR-preview lanes had failures or were still queued/in progress. The server has no self-hosted runner; queued jobs can still await capacity. Do not claim a lane passed unless its run URL says so.
3. **Live A/B was skipped.** No provider API key was present. Shaping/dedupe are opt-in; no live success or cost claim is made.
4. **Agent modes do not meet the requirement.** Plan mode is guidance plus `exit_plan_mode`, not an enforced read-only capability. Code Review mode disables file edit/write but leaves shell tools and delegation. No per-mode reasoning effort defaults exist. See [agent-modes.md](agent-modes.md).
5. **Windows Store package absent.** No MSIX manifest, `.msixupload`, WACK run, clean-VM install/update/uninstall evidence, Store screenshots, or certification submission exists. `msstore`/WACK are not on this machine. The Store build must disable the in-app updater.
6. **Store manifest icon wiring is not done.** The vector masters, exports, and small-size contact sheet exist, but no MSIX manifest references the Store tiles and the existing desktop/Web app-icon pipeline still embeds the raster master. The owner should eyeball `assets/branding-source/brand-preview-16-32-light-dark.png` before packaging.
7. **Security/supply-chain work incomplete.** `pnpm audit --prod --audit-level high` reports 70 vulnerabilities (33 high, 2 critical) and the full audit reports 124. The advisory audit lane makes the backlog visible but does not block CI; dependency remediation is still required. SBOM and signing/build attestations for releases are not wired to a release process.
8. **Stored legacy account grants are not migrated.** Account services and UI are disabled, but existing `deepseek-account-platform` credential records in an old `.credentials.yaml` are not purged by a tested migration.
9. **Brand sweep not rerun.** Internal `dsh-*` identifiers and some fixture/doc strings remain; the final categorized naming sweep has not been executed after the product changes.
10. **Branch protection and final repository metadata** are not finalized; only enable protection after the required CI lanes are green.

## Rollback

Not applicable for the first release. The first stable promotion must be gated on a rollback drill in the beta channel.

## Owner steps (beginner order)

1. Edit `turbo.config.json` and replace the five placeholders with the real Google Form URL, support email, hosted privacy-policy URL, Store Package/Identity/Name, Publisher, and PublisherDisplayName.
2. Reserve the Store name in Partner Center first; copy the identity values exactly. Host `PRIVACY_POLICY.md` at the URL you put in the config. Decide whether to give certification testers a limited disposable model key; never put a real personal key in a file or screenshot.
3. In this repository, set a dedicated key only in your local environment if you want the live A/B run: do not paste it into chat. Then write the task set/acceptance rule before running.
4. Ask the maintainer (or do it yourself) to rerun and green CI, finish plan/Code Review enforcement and per-mode reasoning effort, create the SVG/mono logos and Store tiles, build/wack-test the MSIX in a clean Windows VM, and complete the security backlog.
5. Manually submit the Store listing only after the final audit is READY; this agent must not publish packages/tags or submit to Partner Center.

## Evidence note

Earlier CI logs are in the session's temporary `turbo-ci-logs` folder, not in the repository. The exact CI run URLs are on the fork's Actions page. This audit intentionally records failures rather than marking them passed.
